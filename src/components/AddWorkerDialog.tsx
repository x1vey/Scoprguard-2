import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus } from "lucide-react";
import { useCustomTypes } from "@/hooks/useCustomTypes";

interface AddWorkerDialogProps {
  onAddWorker: (worker: { name: string; email: string; role?: string; hourly_rate?: number; custom_type_id?: string }) => void;
  projectId?: string;
}

export const AddWorkerDialog = ({ onAddWorker, projectId }: AddWorkerDialogProps) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [customTypeId, setCustomTypeId] = useState("");
  
  const { customTypes } = useCustomTypes(projectId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddWorker({
      name,
      email,
      role: role || undefined,
      hourly_rate: hourlyRate ? parseFloat(hourlyRate) : undefined,
      custom_type_id: customTypeId || undefined,
    });
    setName("");
    setEmail("");
    setRole("");
    setHourlyRate("");
    setCustomTypeId("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="w-4 h-4 mr-2" />
          Add Worker
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Worker</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="role">Role (Optional)</Label>
            <Input
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="hourlyRate">Hourly Rate (Optional)</Label>
            <Input
              id="hourlyRate"
              type="number"
              step="0.01"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
            />
          </div>
          {customTypes.length > 0 && (
            <div>
              <Label htmlFor="custom-type">Request Type (Optional)</Label>
              <Select value={customTypeId} onValueChange={setCustomTypeId}>
                <SelectTrigger id="custom-type">
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {customTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <Button type="submit" className="w-full">Add Worker</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
