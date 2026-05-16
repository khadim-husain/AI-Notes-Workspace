"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Sparkles, Mail, Lock, ArrowRight, GitBranch, Globe } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuthStore();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await authService.login(data);
      login(res.data.user, res.data.token);
      toast.success("Welcome back!");
      router.replace("/dashboard");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-violet-600 via-purple-600 to-blue-600 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:3rem_3rem]" />
        {[...Array(5)].map((_, i) => (
          <motion.div key={i} animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }} transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.8 }}
            className="absolute rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20"
            style={{ width: 80 + i * 30, height: 60 + i * 20, top: `${15 + i * 15}%`, left: `${10 + i * 12}%` }} />
        ))}
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold">Peblo AI</span>
          </div>
          <h2 className="text-4xl font-bold leading-tight mb-4">Your ideas deserve a smarter home</h2>
          <p className="text-white/70 text-lg leading-relaxed mb-8">AI-powered notes that summarize, organize, and act on your thoughts automatically.</p>
          <div className="space-y-3">
            {["AI summaries in seconds", "Automatic action item extraction", "Smart search across all notes"].map((f) => (
              <div key={f} className="flex items-center gap-3 text-white/80 text-sm">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center"><ArrowRight className="w-3 h-3" /></div>
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold gradient-text">Peblo AI</span>
          </div>

          <h1 className="text-2xl font-bold mb-1">Welcome back</h1>
          <p className="text-sm text-muted-foreground mb-8">Sign in to your workspace</p>

          {/* Social buttons */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Button variant="outline" className="gap-2 text-sm" onClick={() => toast.info("Demo: use email/password below")}>
              <GitBranch className="w-4 h-4" /> GitHub
            </Button>
            <Button variant="outline" className="gap-2 text-sm" onClick={() => toast.info("Demo: use email/password below")}>
              <Globe className="w-4 h-4" /> Google
            </Button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center"><span className="bg-background px-3 text-xs text-muted-foreground">or continue with email</span></div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" leftIcon={<Mail className="w-4 h-4" />}
                placeholder="alex@example.com" error={errors.email?.message} {...register("email")} />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
              </div>
              <Input id="password" type={showPassword ? "text" : "password"} leftIcon={<Lock className="w-4 h-4" />}
                placeholder="••••••••" error={errors.password?.message}
                rightIcon={
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                {...register("password")} />
            </div>
            <div className="flex items-center gap-2">
              <input id="remember" type="checkbox" className="rounded border-border" {...register("rememberMe")} />
              <Label htmlFor="remember" className="text-xs font-normal text-muted-foreground cursor-pointer">Remember me for 30 days</Label>
            </div>
            <Button type="submit" className="w-full gradient-primary text-white" loading={isSubmitting}>
              Sign in <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-6">
            No account yet?{" "}
            <Link href="/signup" className="text-primary hover:underline font-medium">Create one free</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
