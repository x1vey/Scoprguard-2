import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type Contract = {
  id: string;
  project_id: string;
  status: string;
  current_version_id: string | null;
};

export type ContractVersion = {
  id: string;
  contract_id: string;
  version_number: number;
  status: string;
  created_by: string;
  created_at: string;
};

export type Clause = {
  id: string;
  version_id: string;
  clause_text: string;
  added_by: "owner" | "client" | "system";
  is_default: boolean;
  position: number;
};

export type Decision = {
  id: string;
  version_id: string;
  party: "owner" | "client";
  decision: "accepted" | "rejected";
  remarks: string | null;
  decided_by: string;
  created_at: string;
};

export const DEFAULT_CLAUSES: string[] = [
  "Project scope items listed are the only deliverables unless amended.",
  "Payment terms: invoices due within 14 days of issue.",
  "Revisions limited to reasonable iterations aligned with scope.",
];

export const useContracts = (projectId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const contractQuery = useQuery({
    queryKey: ["contract", projectId],
    queryFn: async () => {
      if (!projectId) return null;
      const { data, error } = await supabase
        .from("contracts")
        .select("*")
        .eq("project_id", projectId)
        .single();
      if (error && error.code !== "PGRST116") throw error; // no rows
      return (data || null) as Contract | null;
    },
    enabled: !!projectId,
  });

  const currentVersionQuery = useQuery({
    queryKey: ["contract-version", contractQuery.data?.current_version_id],
    queryFn: async () => {
      const versionId = contractQuery.data?.current_version_id;
      if (!versionId) return null;
      const { data, error } = await supabase
        .from("contract_versions")
        .select("*")
        .eq("id", versionId)
        .single();
      if (error && error.code !== "PGRST116") throw error; // ignore "no rows" error
      return (data || null) as ContractVersion | null;
    },
    enabled: !!contractQuery.data?.current_version_id,
  });

  const clausesQuery = useQuery({
    queryKey: ["contract-clauses", currentVersionQuery.data?.id],
    queryFn: async () => {
      const versionId = currentVersionQuery.data?.id;
      if (!versionId) return [] as Clause[];
      const { data, error } = await supabase
        .from("contract_version_clauses")
        .select("*")
        .eq("version_id", versionId)
        .order("position", { ascending: true });
      if (error) throw error;
      return data as Clause[];
    },
    enabled: !!currentVersionQuery.data?.id,
  });

  const decisionsQuery = useQuery({
    queryKey: ["contract-decisions", currentVersionQuery.data?.id],
    queryFn: async () => {
      const versionId = currentVersionQuery.data?.id;
      if (!versionId) return [] as Decision[];
      const { data, error } = await supabase
        .from("contract_decisions")
        .select("*")
        .eq("version_id", versionId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Decision[];
    },
    enabled: !!currentVersionQuery.data?.id,
  });

  const initContract = useMutation({
    mutationFn: async (params: { projectId: string; ownerId: string; clauses: string[] }) => {
      const { projectId, ownerId, clauses } = params;
      // create contract
      const { data: c, error: ce } = await supabase
        .from("contracts")
        .insert({ project_id: projectId, created_by: ownerId, status: "pending_client" })
        .select("*")
        .single();
      if (ce) throw ce;

      // compute next version number
      const versionNumber = 1;
      const { data: v, error: ve } = await supabase
        .from("contract_versions")
        .insert({ contract_id: c.id, version_number: versionNumber, status: "proposed", created_by: ownerId })
        .select("*")
        .single();
      if (ve) throw ve;

      // insert clauses
      if (clauses.length) {
        const payload = clauses.map((text, idx) => ({
          version_id: v.id,
          clause_text: text,
          added_by: "owner" as const,
          is_default: DEFAULT_CLAUSES.includes(text),
          position: idx,
        }));
        const { error: cle } = await supabase.from("contract_version_clauses").insert(payload);
        if (cle) throw cle;
      }

      // set current version on contract
      const { error: ue } = await supabase
        .from("contracts")
        .update({ current_version_id: v.id })
        .eq("id", c.id);
      if (ue) throw ue;

      return { contract: c as Contract, version: v as ContractVersion };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", projectId] });
      toast({ title: "Contract initialized" });
    },
    onError: (e: any) => {
      toast({ title: "Failed to initialize contract", description: e.message, variant: "destructive" });
    },
  });

  const recordDecision = useMutation({
    mutationFn: async (params: { versionId: string; party: "owner" | "client"; decision: "accepted" | "rejected"; remarks?: string; userId: string }) => {
      const { versionId, party, decision, remarks, userId } = params;
      const { error } = await supabase.from("contract_decisions").insert({
        version_id: versionId,
        party,
        decision,
        remarks: remarks || null,
        decided_by: userId,
      });
      if (error) throw error;

      if (decision === "accepted") {
        // If both parties accepted, mark version active and contract active
        const { data: decisions } = await supabase
          .from("contract_decisions")
          .select("party, decision")
          .eq("version_id", versionId);
        const partiesAccepted = (decisions || []).filter(d => d.decision === "accepted").map(d => d.party);
        if (partiesAccepted.includes("owner") && partiesAccepted.includes("client")) {
          // activate version
          await supabase.from("contract_versions").update({ status: "active" }).eq("id", versionId);
          // activate contract
          const { data: ver, error: verError } = await supabase
            .from("contract_versions")
            .select("contract_id")
            .eq("id", versionId)
            .single();
          if (!verError && ver?.contract_id) {
            await supabase.from("contracts").update({ status: "active" }).eq("id", ver.contract_id);
          }
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", projectId] });
    },
  });

  const requestAmendment = useMutation({
    mutationFn: async (params: { contractId: string; requesterRole: "owner" | "client"; requesterId: string; remarks?: string; additionalClauses?: string[] }) => {
      const { contractId, requesterRole, requesterId, remarks, additionalClauses } = params;
      // mark contract amend_pending
      await supabase.from("contracts").update({ status: "amend_pending" }).eq("id", contractId);
      // open amendment
      const { error } = await supabase.from("contract_amendments").insert({
        contract_id: contractId,
        requested_by: requesterRole,
        requester_id: requesterId,
        remarks: remarks || null,
        proposed_changes: additionalClauses && additionalClauses.length ? { add: additionalClauses } : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", projectId] });
      toast({ title: "Amendment requested" });
    },
    onError: (e: any) => {
      toast({ title: "Failed to request amendment", description: e.message, variant: "destructive" });
    },
  });

  const createAmendedVersion = useMutation({
    mutationFn: async (params: { contractId: string; creatorId: string; baseClauses: string[]; addedClauses?: string[] }) => {
      const { contractId, creatorId, baseClauses, addedClauses } = params;
      // compute next version number
      const { data: versions } = await supabase
        .from("contract_versions")
        .select("version_number")
        .eq("contract_id", contractId)
        .order("version_number", { ascending: false })
        .limit(1);
      const nextVersion = (versions && versions.length ? versions[0].version_number + 1 : 1);
      const { data: v, error: ve } = await supabase
        .from("contract_versions")
        .insert({ contract_id: contractId, version_number: nextVersion, status: "proposed", created_by: creatorId })
        .select("*")
        .single();
      if (ve) throw ve;
      const clauses = [...baseClauses, ...(addedClauses || [])];
      const payload = clauses.map((text, idx) => ({
        version_id: v.id,
        clause_text: text,
        added_by: DEFAULT_CLAUSES.includes(text) ? ("system" as const) : (idx < baseClauses.length ? ("owner" as const) : ("client" as const)),
        is_default: DEFAULT_CLAUSES.includes(text),
        position: idx,
      }));
      const { error: ce } = await supabase.from("contract_version_clauses").insert(payload);
      if (ce) throw ce;
      await supabase.from("contracts").update({ current_version_id: v.id }).eq("id", contractId);
      return v as ContractVersion;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", projectId] });
      toast({ title: "Amended version created" });
    },
    onError: (e: any) => {
      toast({ title: "Failed to create amended version", description: e.message, variant: "destructive" });
    },
  });

  return {
    contract: contractQuery.data,
    version: currentVersionQuery.data,
    clauses: clausesQuery.data || [],
    decisions: decisionsQuery.data || [],
    isLoading: contractQuery.isLoading || currentVersionQuery.isLoading,
    initContract: initContract.mutate,
    recordDecision: recordDecision.mutate,
    requestAmendment: requestAmendment.mutate,
    createAmendedVersion: createAmendedVersion.mutate,
    refetch: () => {
      contractQuery.refetch();
      currentVersionQuery.refetch();
      clausesQuery.refetch();
      decisionsQuery.refetch();
    },
  };
};


