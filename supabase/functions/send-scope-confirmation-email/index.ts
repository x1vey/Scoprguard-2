import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ScopeConfirmationRequest {
    projectId: string;
    projectTitle: string;
    scopeItemName: string;
    scopeItemDescription?: string;
    recipientEmail: string;
    recipientName?: string;
    actionType: 'accepted' | 'rejected';
    actionBy: 'client' | 'freelancer';
    suggestedPrice?: number;
    currency?: string;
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
            scopeItemName,
            scopeItemDescription,
            recipientEmail,
            recipientName,
            actionType,
            actionBy,
            suggestedPrice,
            currency = 'USD'
        }: ScopeConfirmationRequest = await req.json()

        const actionDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })

        const actionText = actionType === 'accepted' ? 'accepted' : 'rejected'
        const actionEmoji = actionType === 'accepted' ? '✅' : '❌'
        const actionColor = actionType === 'accepted' ? '#10b981' : '#ef4444'
        const actionBgColor = actionType === 'accepted' ? '#f0fdf4' : '#fef2f2'
        const actorRole = actionBy === 'client' ? 'Client' : 'Freelancer'
        const recipientRole = actionBy === 'client' ? 'freelancer' : 'client'

        const emailHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Scope Item ${actionText.charAt(0).toUpperCase() + actionText.slice(1)}</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, ${actionColor} 0%, ${actionColor}dd 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">${actionEmoji} Scope Item ${actionText.charAt(0).toUpperCase() + actionText.slice(1)}</h1>
          </div>
          
          <div style="background: #ffffff; padding: 40px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
            <h2 style="color: #1f2937; margin-top: 0;">
              ${actorRole} ${actionText} a scope item
            </h2>
            
            <p style="font-size: 16px; color: #4b5563;">
              ${actionType === 'accepted'
                ? `Great news! The ${recipientRole === 'client' ? 'freelancer' : 'client'} has accepted a scope item for <strong>${projectTitle}</strong>.`
                : `A scope item for <strong>${projectTitle}</strong> has been ${actionText}.`
            }
            </p>
            
            <div style="background: ${actionBgColor}; border-left: 4px solid ${actionColor}; padding: 20px; margin: 20px 0;">
              <h3 style="margin: 0 0 10px 0; color: #1f2937; font-size: 18px;">📝 Scope Item Details</h3>
              <p style="margin: 5px 0; color: #374151;"><strong>Item:</strong> ${scopeItemName}</p>
              ${scopeItemDescription ? `<p style="margin: 5px 0; color: #374151;"><strong>Description:</strong> ${scopeItemDescription}</p>` : ''}
              <p style="margin: 5px 0; color: #374151;"><strong>${actionText.charAt(0).toUpperCase() + actionText.slice(1)} by:</strong> ${actorRole}</p>
              <p style="margin: 5px 0; color: #374151;"><strong>Date:</strong> ${actionDate}</p>
              ${suggestedPrice ? `<p style="margin: 5px 0; color: #374151;"><strong>Price:</strong> ${currency} ${suggestedPrice.toLocaleString()}</p>` : ''}
            </div>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin: 0 0 10px 0; color: #1f2937; font-size: 16px;">📌 What This Means</h3>
              ${actionType === 'accepted'
                ? `
                  <p style="margin: 10px 0; color: #4b5563;">
                    ${recipientRole === 'client'
                    ? `The freelancer has accepted your proposed scope item. It will now be added to the project scope and work can begin on this item.`
                    : `The client has accepted this scope item. You can now proceed with the work as outlined.`
                }
                  </p>
                  <ul style="margin: 10px 0; padding-left: 20px; color: #4b5563;">
                    ${recipientRole === 'client'
                    ? `
                        <li>This item is now part of the official project scope</li>
                        <li>You can track its progress in your project portal</li>
                        <li>The freelancer will begin work according to the agreed timeline</li>
                      `
                    : `
                        <li>Begin work on this scope item as agreed</li>
                        <li>Keep the client updated on progress</li>
                        <li>Submit for review when completed</li>
                      `
                }
                  </ul>
                `
                : `
                  <p style="margin: 10px 0; color: #4b5563;">
                    This scope item has been ${actionText}. ${recipientRole === 'client'
                    ? 'You may want to discuss this with your freelancer to understand their reasoning.'
                    : 'You may want to discuss alternative approaches or adjustments with the client.'
                }
                  </p>
                `
            }
            </div>
            
            <p style="font-size: 14px; color: #6b7280; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <strong>Project:</strong> ${projectTitle}<br>
              <strong>Project ID:</strong> ${projectId.slice(0, 8)}...
            </p>
            
            <p style="font-size: 14px; color: #9ca3af; margin-top: 30px; text-align: center;">
              This is an automated message from ScopeGuard. Please do not reply to this email.
            </p>
          </div>
        </body>
      </html>
    `

        const emailResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                from: 'ScopeGuard <noreply@scopeguard.app>',
                to: [recipientEmail],
                subject: `${actionEmoji} Scope Item ${actionText.charAt(0).toUpperCase() + actionText.slice(1)}: ${scopeItemName} - ${projectTitle}`,
                html: emailHTML,
            }),
        })

        if (!emailResponse.ok) {
            const errorText = await emailResponse.text()
            console.error('Failed to send email:', errorText)
            throw new Error('Failed to send scope confirmation email')
        }

        const data = await emailResponse.json()

        return new Response(
            JSON.stringify({ success: true, data }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            },
        )
    } catch (error) {
        console.error('Error sending scope confirmation email:', error)
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400,
            },
        )
    }
})
