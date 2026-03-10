import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Mail, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { design } from "@/design/system";

interface ClientOTPVerificationProps {
  projectId: string;
  clientEmail: string;
  onVerified: () => void;
}

export function ClientOTPVerification({ projectId, clientEmail, onVerified }: ClientOTPVerificationProps) {
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const { toast } = useToast();

  const sendOTP = async () => {
    setIsLoading(true);
    try {
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

      console.log('🔐 Generated OTP:', otpCode);
      console.log('📧 Sending to:', clientEmail);

      const { error: insertError } = await supabase
        .from('client_verification_codes')
        .insert({
          project_id: projectId,
          client_email: clientEmail,
          verification_code: otpCode,
          expires_at: expiresAt.toISOString(),
        });

      if (insertError) {
        console.error('❌ Database error:', insertError);
        throw insertError;
      }

      console.log('✅ OTP stored in database');
      console.log('📤 Sending email via Resend Edge Function...');

      const { error: emailError } = await supabase.functions.invoke('send-otp-email', {
        body: {
          email: clientEmail,
          otp: otpCode,
          projectId: projectId,
        }
      });

      if (emailError) {
        console.error('❌ Email error:', emailError);
        toast({
          title: "Email sending failed",
          description: "Check console for OTP code",
          variant: "destructive",
        });
      } else {
        console.log('✅ Email sent via Resend!');
        toast({
          title: "OTP Sent!",
          description: `Verification code sent to ${clientEmail}`,
        });
      }

      setOtpSent(true);
    } catch (error: any) {
      console.error('❌ Error:', error);
      toast({
        title: "Failed to generate OTP",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter a 6-digit code",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('client_verification_codes')
        .select('*')
        .eq('project_id', projectId)
        .eq('client_email', clientEmail)
        .eq('verification_code', otp)
        .is('verified_at', null)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error || !data) {
        toast({
          title: "Invalid or Expired OTP",
          description: "Please request a new code",
          variant: "destructive",
        });
        return;
      }

      await supabase
        .from('client_verification_codes')
        .update({ verified_at: new Date().toISOString() })
        .eq('id', data.id);

      sessionStorage.setItem(`client_verified_${projectId}`, 'true');
      sessionStorage.setItem(`client_email_${projectId}`, clientEmail);

      toast({
        title: "Verified!",
        description: "Access granted",
      });

      onVerified();
    } catch (error: any) {
      toast({
        title: "Verification failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={design.pageCenter("default", "bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4")}>
      <Card className="w-full max-w-md" style={design.style.cardShadow}>
        <CardHeader className="text-center">
          <div
            className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={design.style.primaryGradient}
          >
            <Shield className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">Client Verification</CardTitle>
          <CardDescription>
            Verify your email to access the project
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="w-4 h-4" />
              <span>{clientEmail}</span>
            </div>
          </div>

          {!otpSent ? (
            <Button
              onClick={sendOTP}
              disabled={isLoading}
              className={`w-full ${design.button.primaryGradient}`}
            >
              {isLoading ? "Sending..." : "Send Verification Code"}
            </Button>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Enter 6-Digit Code
                </label>
                <Input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="text-center text-2xl tracking-widest"
                />
              </div>

              <Button
                onClick={verifyOTP}
                disabled={isLoading || otp.length !== 6}
                className={`w-full ${design.button.primaryGradient}`}
              >
                {isLoading ? "Verifying..." : "Verify Code"}
              </Button>

              <Button
                onClick={sendOTP}
                disabled={isLoading}
                variant="outline"
                className="w-full"
              >
                Resend Code
              </Button>
            </div>
          )}

          <p className="text-xs text-center text-muted-foreground">
            The verification code will expire in 15 minutes
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
