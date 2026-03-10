import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { projectId, projectTitle, clientEmail, shareableUrl, freelancerName } = await req.json()

    const projectUrl = `${req.headers.get('origin')}/client/${shareableUrl}`

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'ScopeGuard <noreply@scopeguard.app>',
        to: [clientEmail],
        subject: `You've been added to a project: ${projectTitle}`,
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Project Invitation</title>
            </head>
            <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 28px;">🎯 ScopeGuard</h1>
              </div>
              
              <div style="background: #ffffff; padding: 40px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
                <h2 style="color: #1f2937; margin-top: 0;">You've been invited to a project!</h2>
                
                <p style="font-size: 16px; color: #4b5563;">
                  <strong>${freelancerName || 'A freelancer'}</strong> has added you to the project:
                </p>
                
                <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <h3 style="margin: 0 0 10px 0; color: #1f2937; font-size: 20px;">${projectTitle}</h3>
                  <p style="margin: 0; color: #6b7280; font-size: 14px;">Project ID: ${projectId.slice(0, 8)}...</p>
                </div>
                
                <p style="font-size: 16px; color: #4b5563;">
                  Click the button below to access the project and review the scope of work:
                </p>
                
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${projectUrl}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                    Access Project
                  </a>
                </div>
                
                <p style="font-size: 14px; color: #6b7280; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                  Or copy and paste this link into your browser:<br>
                  <a href="${projectUrl}" style="color: #667eea; word-break: break-all;">${projectUrl}</a>
                </p>
                
                <p style="font-size: 14px; color: #9ca3af; margin-top: 30px; text-align: center;">
                  This is an automated message from ScopeGuard. Please do not reply to this email.
                </p>
              </div>
            </body>
          </html>
        `,
      }),
    })

    const data = await res.json()

    return new Response(
      JSON.stringify(data),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})
