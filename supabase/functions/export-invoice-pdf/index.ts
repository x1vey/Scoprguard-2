import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const { invoiceId } = await req.json();

    // Fetch invoice data
    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .select(`
        *,
        projects (
          title,
          client_name,
          client_email
        )
      `)
      .eq("id", invoiceId)
      .single();

    if (invoiceError) throw invoiceError;

    // Generate simple HTML for PDF
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
            .invoice-title { font-size: 32px; font-weight: bold; }
            .details { margin: 20px 0; }
            .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
            .total { font-size: 24px; font-weight: bold; margin-top: 30px; text-align: right; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="invoice-title">INVOICE</div>
            <div>${invoice.invoice_number}</div>
          </div>
          
          <div class="details">
            <h3>Bill To:</h3>
            <p>${invoice.projects.client_name || invoice.projects.client_email}</p>
            <p>${invoice.projects.client_email}</p>
          </div>

          <div class="details">
            <h3>Project:</h3>
            <p>${invoice.projects.title}</p>
          </div>

          <div class="details">
            <div class="detail-row">
              <span>Due Date:</span>
              <span>${new Date(invoice.due_date).toLocaleDateString()}</span>
            </div>
            <div class="detail-row">
              <span>Status:</span>
              <span>${invoice.status.toUpperCase()}</span>
            </div>
          </div>

          ${invoice.notes ? `<div class="details"><h3>Notes:</h3><p>${invoice.notes}</p></div>` : ''}

          <div class="total">
            Total: $${invoice.amount.toFixed(2)}
          </div>
        </body>
      </html>
    `;

    // For a production app, you'd use a proper PDF generation library
    // For now, returning HTML that can be printed as PDF
    return new Response(html, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/html",
      },
    });

  } catch (error: any) {
    console.error("Error generating invoice PDF:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
