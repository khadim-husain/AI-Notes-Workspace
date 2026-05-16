"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Sparkles, ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({ email: z.string().email("Enter a valid email") });
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await authService.forgotPassword(data.email);
      setSent(true);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send reset email");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold gradient-text">Peblo AI</span>
        </div>

        {sent ? (
          <div className="text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
              <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
            </motion.div>
            <h1 className="text-2xl font-bold mb-2">Check your inbox</h1>
            <p className="text-sm text-muted-foreground mb-6">
              We sent a password reset link to <strong>{getValues("email")}</strong>
            </p>
            <Link href="/login">
              <Button variant="outline" className="gap-2"><ArrowLeft className="w-4 h-4" /> Back to sign in</Button>
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold mb-1">Forgot password?</h1>
            <p className="text-sm text-muted-foreground mb-8">Enter your email and we&apos;ll send you a reset link.</p>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input id="email" type="email" leftIcon={<Mail className="w-4 h-4" />}
                  placeholder="alex@example.com" error={errors.email?.message} {...register("email")} />
              </div>
              <Button type="submit" className="w-full gradient-primary text-white" loading={isSubmitting}>
                Send reset link <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
            <div className="mt-6 text-center">
              <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground flex items-center justify-center gap-2 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to sign in
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
