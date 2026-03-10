import { useUser } from "@clerk/clerk-react";
import { useMockUser, TEST_MODE } from "@/hooks/useMockUser";
import { useInvoices } from "@/hooks/useInvoices";
import { useProjects } from "@/hooks/useProjects";
import { InvoiceDialog } from "@/components/InvoiceDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, FileText, Download, DollarSign, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { design } from "@/design/system";

const Invoices = () => {
  const clerkUser = useUser();
  const mockUser = useMockUser();
  const { user } = TEST_MODE ? mockUser : clerkUser;
  const { projects } = useProjects(user?.id);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const { invoices, isLoading, createInvoice, updateInvoiceStatus } = useInvoices(selectedProjectId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-500';
      case 'sent': return 'bg-blue-500';
      case 'overdue': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const handleExportPDF = async (invoiceId: string) => {
    const { data, error } = await supabase.functions.invoke('export-invoice-pdf', {
      body: { invoiceId }
    });

    if (error) {
      console.error('Error exporting PDF:', error);
      return;
    }

    const blob = new Blob([data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${invoiceId}.pdf`;
    a.click();
  };

  if (isLoading) {
    return (
      <div className={design.pageCenter("animated")}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Loading invoices...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={design.page("animated")}>
      <header className={design.header("glass")}>
        <div className={design.container("default", "py-4 flex items-center justify-between")}>
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon" className={design.button.ghost}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-3 group">
              <div className="relative">
                <Shield className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
                <div className="absolute inset-0 bg-primary/20 blur-xl group-hover:bg-primary/40 transition-all" />
              </div>
              <span className={design.brandText()}>{design.brandName}</span>
            </div>
          </div>
        </div>
      </header>

      <div className={design.container("content")}>
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className={design.gradientHeading("flex items-center gap-3")}>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              Invoices
            </h1>
            <p className="text-lg text-muted-foreground">Manage project invoices and payments</p>
          </div>
          {selectedProjectId && (
            <InvoiceDialog projectId={selectedProjectId} onCreateInvoice={createInvoice} />
          )}
        </div>

        <div className="mb-8">
          <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger className="w-full md:w-[400px] h-12 glass-strong border-white/10">
              <SelectValue placeholder="Select a project to view invoices" />
            </SelectTrigger>
            <SelectContent className="glass-strong border-white/10">
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {!selectedProjectId ? (
          <Card className={design.glassCard("text-center py-20")}>
            <CardContent className="pt-6">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <FileText className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3 gradient-text">Select a Project</h3>
              <p className="text-muted-foreground text-lg">Choose a project from the dropdown to view and manage its invoices</p>
            </CardContent>
          </Card>
        ) : invoices.length === 0 ? (
          <Card className={design.glassCard("text-center py-20")}>
            <CardContent className="pt-6">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                <FileText className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3 gradient-text">No Invoices Yet</h3>
              <p className="text-muted-foreground text-lg mb-8">Create your first invoice to get started</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {invoices.map((invoice, i) => (
              <Card
                key={invoice.id}
                className={design.glassCard("hover-lift animate-fade-in-up")}
                style={design.style.animationDelay(i)}
              >
                <CardHeader>
                  <CardTitle className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-3 text-xl">
                        <FileText className="w-6 h-6 text-primary" />
                        <span>{invoice.invoice_number}</span>
                      </div>
                      <Badge className={`mt-3 ${getStatusColor(invoice.status)} text-white`}>
                        {invoice.status.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-3xl font-bold gradient-text">
                        <DollarSign className="w-6 h-6" />
                        {invoice.amount.toFixed(2)}
                      </div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="glass p-4 rounded-lg">
                      <span className="text-sm text-muted-foreground">Due Date</span>
                      <div className="font-semibold text-lg mt-1">{format(new Date(invoice.due_date), 'MMM dd, yyyy')}</div>
                    </div>
                    {invoice.paid_at && (
                      <div className="glass p-4 rounded-lg">
                        <span className="text-sm text-muted-foreground">Paid On</span>
                        <div className="font-semibold text-lg mt-1">{format(new Date(invoice.paid_at), 'MMM dd, yyyy')}</div>
                      </div>
                    )}
                  </div>
                  {invoice.notes && (
                    <div className="glass p-4 rounded-lg">
                      <span className="text-sm text-muted-foreground font-semibold">Notes</span>
                      <p className="mt-2 text-foreground/90">{invoice.notes}</p>
                    </div>
                  )}
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportPDF(invoice.id)}
                      className={design.glassCard(design.button.ghost)}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export PDF
                    </Button>
                    {invoice.status !== 'paid' && (
                      <Button
                        size="sm"
                        onClick={() => updateInvoiceStatus({ id: invoice.id, status: 'paid' })}
                        className={design.button.primaryGradient}
                      >
                        Mark as Paid
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Invoices;
