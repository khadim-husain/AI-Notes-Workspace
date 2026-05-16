"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { User, Bell, Shield, Sparkles, Palette, Save, Camera } from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useAuthStore } from "@/store/auth.store";
import { useAIStore } from "@/store/ai.store";
import { authService } from "@/services/auth.service";
import { getInitials } from "@/lib/utils";
import { useTheme } from "next-themes";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(6, "Enter current password"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });

type ProfileData = z.infer<typeof profileSchema>;
type PasswordData = z.infer<typeof passwordSchema>;

function SettingRow({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-4">
      <div className="flex-1 min-w-0 pr-4">
        <p className="text-sm font-medium">{label}</p>
        {desc && <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const { usage } = useAIStore();
  const { theme, setTheme } = useTheme();
  const [aiEnabled, setAiEnabled] = useState(user?.preferences.aiEnabled ?? true);
  const [notifications, setNotifications] = useState(user?.preferences.notificationsEnabled ?? true);
  const [emailDigest, setEmailDigest] = useState(true);
  const [autoSave, setAutoSave] = useState(true);

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors, isSubmitting: profileSubmitting } } = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "" },
  });

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors, isSubmitting: pwdSubmitting } } = useForm<PasswordData>({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSave = async (data: ProfileData) => {
    const res = await authService.updateProfile(data);
    updateUser({ name: res.data.name, email: res.data.email });
    toast.success("Profile updated successfully");
  };

  const onPasswordChange = async (data: PasswordData) => {
    await authService.changePassword(data.currentPassword, data.newPassword);
    toast.success("Password changed successfully");
    resetPwd();
  };

  const aiUsagePct = Math.round((usage.tokensUsed / usage.tokensLimit) * 100);

  return (
    <AppLayout title="Settings">
      <div className="p-6 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-xl font-bold">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your account, preferences, and AI settings</p>
        </motion.div>

        <Tabs defaultValue="profile">
          <TabsList className="mb-6">
            <TabsTrigger value="profile" className="gap-2"><User className="w-3.5 h-3.5" />Profile</TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2"><Bell className="w-3.5 h-3.5" />Notifications</TabsTrigger>
            <TabsTrigger value="ai" className="gap-2"><Sparkles className="w-3.5 h-3.5" />AI</TabsTrigger>
            <TabsTrigger value="security" className="gap-2"><Shield className="w-3.5 h-3.5" />Security</TabsTrigger>
            <TabsTrigger value="appearance" className="gap-2"><Palette className="w-3.5 h-3.5" />Appearance</TabsTrigger>
          </TabsList>

          {/* Profile */}
          <TabsContent value="profile">
            <Card>
              <CardHeader><CardTitle className="text-base">Profile Information</CardTitle><CardDescription>Update your name, email and avatar</CardDescription></CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={user?.avatar} />
                      <AvatarFallback className="text-lg">{getInitials(user?.name ?? "U")}</AvatarFallback>
                    </Avatar>
                    <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors">
                      <Camera className="w-3 h-3 text-white" />
                    </button>
                  </div>
                  <div>
                    <p className="font-semibold">{user?.name}</p>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                    <span className="text-xs text-violet-600 dark:text-violet-400 font-medium capitalize">{user?.plan} plan</span>
                  </div>
                </div>
                <form onSubmit={handleProfile(onProfileSave)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Full Name</Label>
                      <Input error={profileErrors.name?.message} {...regProfile("name")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Email</Label>
                      <Input type="email" error={profileErrors.email?.message} {...regProfile("email")} />
                    </div>
                  </div>
                  <Button type="submit" loading={profileSubmitting} className="gap-2"><Save className="w-4 h-4" />Save Changes</Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader><CardTitle className="text-base">Notification Preferences</CardTitle></CardHeader>
              <CardContent className="divide-y divide-border">
                <SettingRow label="Push notifications" desc="Receive notifications in the browser">
                  <Switch checked={notifications} onCheckedChange={(v) => { setNotifications(v); toast.success(v ? "Notifications enabled" : "Notifications disabled"); }} />
                </SettingRow>
                <SettingRow label="Email digest" desc="Weekly summary of your notes activity">
                  <Switch checked={emailDigest} onCheckedChange={setEmailDigest} />
                </SettingRow>
                <SettingRow label="AI completion alerts" desc="Notify when AI analysis is ready">
                  <Switch defaultChecked />
                </SettingRow>
                <SettingRow label="Share link views" desc="When someone views your shared notes">
                  <Switch defaultChecked />
                </SettingRow>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI */}
          <TabsContent value="ai">
            <div className="space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-base">AI Usage</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Tokens used this month</span>
                    <span className="text-sm font-semibold">{usage.tokensUsed.toLocaleString()} / {usage.tokensLimit.toLocaleString()}</span>
                  </div>
                  <Progress value={aiUsagePct} className="mb-3" />
                  <p className="text-xs text-muted-foreground">{aiUsagePct}% of your monthly token limit used. Resets on the 1st.</p>
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    {[["Today", usage.requestsToday], ["This Month", usage.requestsThisMonth], ["Total", usage.totalRequests]].map(([label, val]) => (
                      <div key={label as string} className="bg-muted/50 rounded-xl p-3 text-center">
                        <p className="text-lg font-bold">{val}</p>
                        <p className="text-[10px] text-muted-foreground">{label}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-base">AI Preferences</CardTitle></CardHeader>
                <CardContent className="divide-y divide-border">
                  <SettingRow label="Enable AI features" desc="Turn AI assistant on or off globally">
                    <Switch checked={aiEnabled} onCheckedChange={(v) => { setAiEnabled(v); updateUser({ preferences: { ...user!.preferences, aiEnabled: v } }); toast.success(v ? "AI enabled" : "AI disabled"); }} />
                  </SettingRow>
                  <SettingRow label="Auto-summarize new notes" desc="Generate summaries automatically when creating notes">
                    <Switch defaultChecked={false} />
                  </SettingRow>
                  <SettingRow label="Inline suggestions" desc="Show AI writing suggestions as you type">
                    <Switch defaultChecked />
                  </SettingRow>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security">
            <div className="space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-base">Change Password</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={handlePwd(onPasswordChange)} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Current password</Label>
                      <Input type="password" placeholder="••••••••" error={pwdErrors.currentPassword?.message} {...regPwd("currentPassword")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>New password</Label>
                      <Input type="password" placeholder="Min 8 characters" error={pwdErrors.newPassword?.message} {...regPwd("newPassword")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Confirm new password</Label>
                      <Input type="password" placeholder="Repeat new password" error={pwdErrors.confirmPassword?.message} {...regPwd("confirmPassword")} />
                    </div>
                    <Button type="submit" loading={pwdSubmitting} className="gap-2"><Save className="w-4 h-4" />Update Password</Button>
                  </form>
                </CardContent>
              </Card>
              <Card className="border-destructive/30">
                <CardHeader><CardTitle className="text-base text-destructive">Danger Zone</CardTitle></CardHeader>
                <CardContent>
                  <SettingRow label="Delete account" desc="Permanently delete your account and all data">
                    <Button variant="destructive" size="sm" onClick={() => toast.error("This is a demo — account deletion is disabled")}>Delete account</Button>
                  </SettingRow>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Appearance */}
          <TabsContent value="appearance">
            <div className="space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-base">Theme</CardTitle><CardDescription>Choose your preferred color scheme</CardDescription></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-3">
                    {(["light", "dark", "system"] as const).map((t) => (
                      <button key={t} onClick={() => { setTheme(t); toast.success(`Theme set to ${t}`); }}
                        className={`p-4 rounded-xl border-2 transition-all text-center ${theme === t ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}>
                        <div className={`w-8 h-8 rounded-lg mx-auto mb-2 ${t === "light" ? "bg-white border border-gray-200" : t === "dark" ? "bg-gray-900" : "bg-gradient-to-br from-white to-gray-900"}`} />
                        <p className="text-xs font-medium capitalize">{t}</p>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-base">Editor Preferences</CardTitle></CardHeader>
                <CardContent className="divide-y divide-border">
                  <SettingRow label="Auto-save notes" desc="Automatically save notes every 3 seconds">
                    <Switch checked={autoSave} onCheckedChange={setAutoSave} />
                  </SettingRow>
                  <SettingRow label="Default note view" desc="Grid or list layout for notes page">
                    <select className="text-xs rounded-lg border border-input bg-background px-2 h-8 focus:outline-none focus:ring-2 focus:ring-ring">
                      <option>Grid</option><option>List</option>
                    </select>
                  </SettingRow>
                  <SettingRow label="Font size" desc="Editor font size preference">
                    <select className="text-xs rounded-lg border border-input bg-background px-2 h-8 focus:outline-none focus:ring-2 focus:ring-ring">
                      <option>Small</option><option selected>Medium</option><option>Large</option>
                    </select>
                  </SettingRow>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
