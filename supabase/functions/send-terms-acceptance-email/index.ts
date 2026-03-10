import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface TermsAcceptanceRequest {
    projectId: string;
    projectTitle: string;
    clientEmail: string;
    freelancerEmail: string;
    freelancerName: string;
    termsDetails?: {
        estimatedCost: number;
        currency: string;
        freeRevisions: number;
    };
}

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const {
            projectId,
            projectTitle,
            clientEmail,
            freelancerEmail,
            freelancerName,
            termsDetails
        }: TermsAcceptanceRequest = await req.json()

        const acceptanceDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })

        const costInfo = termsDetails
            ? `${termsDetails.currency} ${termsDetails.estimatedCost.toLocaleString()} • ${termsDetails.freeRevisions} free revisions`
            : ''

        // Email template for both parties
        const createEmailHTML = (recipient: 'client' | 'freelancer') => `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Terms Accepted - ${projectTitle}</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">✅ Terms Accepted!</h1>
          </div>
          
          <div style="background: #ffffff; padding: 40px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
            <h2 style="color: #1f2937; margin-top: 0;">
              ${recipient === 'client' ? 'Thank you for accepting the terms!' : 'Your client has accepted the project terms!'}
            </h2>
            
            <p style="font-size: 16px; color: #4b5563;">
              ${recipient === 'client'
                ? `You've successfully accepted the terms for <strong>${projectTitle}</strong>. Both you and ${freelancerName} have received this confirmation.`
                : `Great news! Your client has accepted the terms for <strong>${projectTitle}</strong>.`
            }
            </p>
            
            <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0;">
              <h3 style="margin: 0 0 10px 0; color: #1f2937; font-size: 18px;">📋 Project Details</h3>
              <p style="margin: 5px 0; color: #374151;"><strong>Project:</strong> ${projectTitle}</p>
              <p style="margin: 5px 0; color: #374151;"><strong>Project ID:</strong> ${projectId.slice(0, 8)}...</p>
              <p style="margin: 5px 0; color: #374151;"><strong>Accepted on:</strong> ${acceptanceDate}</p>
              ${costInfo ? `<p style="margin: 5px 0; color: #374151;"><strong>Terms:</strong> ${costInfo}</p>` : ''}
            </div>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin: 0 0 10px 0; color: #1f2937; font-size: 16px;">📌 Next Steps</h3>
              <ul style="margin: 10px 0; padding-left: 20px; color: #4b5563;">
                ${recipient === 'client'
                ? `
                    <li>Access your project portal to track progress</li>
                    <li>Review and approve scope items as work progresses</li>
                    <li>Communicate with ${freelancerName} about any questions</li>
                  `
                : `
                    <li>Begin work on the accepted scope items</li>
                    <li>Keep your client updated on progress</li>
                    <li>Submit completed work for client review</li>
                  `
            }
              </ul>
            </div>
            
            <p style="font-size: 14px; color: #6b7280; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              This confirmation was sent to:
              <br><strong>Freelancer:</strong> ${freelancerEmail}
              <br><strong>Client:</strong> ${clientEmail}
            </p>
            
            <p style="font-size: 14px; color: #9ca3af; margin-top: 30px; text-align: center;">
              This is an automated message from ScopeGuard. Please do not reply to this email.
            </p>
          </div>
        </body>
      </html>
    `

        // Send email to client
        const clientResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                from: 'ScopeGuard <noreply@scopeguard.app>',
                to: [clientEmail],
                subject: `✅ Terms Accepted: ${projectTitle}`,
                html: createEmailHTML('client'),
            }),
        })

        // Send email to freelancer
        const freelancerResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                from: 'ScopeGuard <noreply@scopeguard.app>',
                to: [freelancerEmail],
                subject: `✅ Client Accepted Terms: ${projectTitle}`,
                html: createEmailHTML('freelancer'),
            }),
        })

        const clientData = await clientResponse.json()
        const freelancerData = await freelancerResponse.json()

        return new Response(
            JSON.stringify({
                success: true,
                clientEmail: clientData,
                freelancerEmail: freelancerData,
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            },
        )
    } catch (error) {
        console.error('Error sending terms acceptance email:', error)
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400,
            },
        )
    }
})
