import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface VerificationRequest {
  projectId: string;
  clientEmail: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { projectId, clientEmail }: VerificationRequest = await req.json();

    console.log("Sending verification code to:", clientEmail, "for project:", projectId);

    // 1. Verify project exists and get client_email
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('client_email')
      .eq('id', projectId)
      .is('deleted_at', null)
      .single();

    if (projectError || !project) {
      console.error('Project not found:', projectError);
      return new Response(
        JSON.stringify({ error: 'Project not found', success: false }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // 2. Verify the email matches the project's client email
    if (project.client_email !== clientEmail) {
      console.error('Email mismatch for project');
      return new Response(
        JSON.stringify({ error: 'Email does not match project client', success: false }),
        { status: 403, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // 3. Rate limiting - check for recent verification requests
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { data: recentCodes, error: recentError } = await supabase
      .from('client_verification_codes')
      .select('created_at')
      .eq('client_email', clientEmail)
      .eq('project_id', projectId)
      .gte('created_at', oneHourAgo);

    if (recentError) {
      console.error('Error checking recent codes:', recentError);
    }

    if (recentCodes && recentCodes.length >= 3) {
      console.log('Rate limit exceeded for:', clientEmail);
      return new Response(
        JSON.stringify({ 
          error: 'Too many verification requests. Please try again in an hour.',
          success: false 
        }),
        { status: 429, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // 4. Clean up old expired codes for this project/email
    await supabase
      .from('client_verification_codes')
      .delete()
      .eq('client_email', clientEmail)
      .eq('project_id', projectId)
      .lt('expires_at', new Date().toISOString());

    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set expiration to 15 minutes from now
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    // Store verification code in database
    const { error: dbError } = await supabase
      .from("client_verification_codes")
      .insert({
        project_id: projectId,
        client_email: clientEmail,
        verification_code: verificationCode,
        expires_at: expiresAt,
      });

    if (dbError) {
      console.error("Failed to store verification code:", dbError);
      throw new Error("Failed to store verification code");
    }

    console.log("Verification code stored successfully");

    // Send email with verification code using fetch
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'ScopeGuard <onboarding@resend.dev>',
        to: [clientEmail],
        subject: 'Your ScopeGuard Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #333;">ScopeGuard Access Code</h1>
            <p style="font-size: 16px; color: #666;">Your verification code is:</p>
            <div style="background-color: #f4f4f4; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
              <h2 style="font-size: 32px; letter-spacing: 8px; margin: 0; color: #000;">${verificationCode}</h2>
            </div>
            <p style="font-size: 14px; color: #666;">This code will expire in 15 minutes.</p>
            <p style="font-size: 14px; color: #666;">If you didn't request this code, please ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="font-size: 12px; color: #999;">Powered by ScopeGuard</p>
          </div>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error("Failed to send email:", errorText);
      throw new Error("Failed to send verification email");
    }

    console.log("Email sent successfully");

    return new Response(
      JSON.stringify({ 
        success: true,
        message: "Verification code sent successfully" 
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in send-verification-code function:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      {
        status: 500,
        headers: { 
          "Content-Type": "application/json", 
          ...corsHeaders 
        },
      }
    );
  }
};

serve(handler);
