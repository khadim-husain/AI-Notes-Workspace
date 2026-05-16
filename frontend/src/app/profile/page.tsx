"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Camera, Edit3, Mail, Calendar, Crown, FileText, Star, Sparkles, Save } from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/store/auth.store";
import { useNotesStore } from "@/store/notes.store";
import { authService } from "@/services/auth.service";
import { getInitials, formatDate } from "@/lib/utils";

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const { notes } = useNotesStore();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);

  const activeNotes = notes.filter((n) => n.status === "active").length;
  const favoritesCount = notes.filter((n) => n.isFavorite).length;
  const totalWords = notes.reduce((acc, n) => acc + n.wordCount, 0);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authService.updateProfile({ name });
      updateUser({ name: res.data.name });
      setIsEditing(false);
      toast.success("Profile updated!");
    } finally { setSaving(false); }
  };

  return (
    <AppLayout title="Profile">
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold">My Profile</h1>
          <p className="text-sm text-muted-foreground mt-1">View and manage your personal information</p>
        </motion.div>

        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="relative shrink-0">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback className="text-2xl">{getInitials(user?.name ?? "U")}</AvatarFallback>
                  </Avatar>
                  <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full gradient-primary flex items-center justify-center shadow-glow hover:shadow-glow-lg transition-shadow">
                    <Camera className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <h2 className="text-xl font-bold">{user?.name}</h2>
                    {user?.plan === "pro" && (
                      <Badge variant="default" className="gap-1 text-[10px]">
                        <Crown className="w-3 h-3 text-amber-400" /> Pro
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground flex items-center justify-center sm:justify-start gap-1.5 mb-3">
                    <Mail className="w-3.5 h-3.5" /> {user?.email}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center justify-center sm:justify-start gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Member since {formatDate(user?.createdAt ?? new Date().toISOString())}
                  </p>

                  <div className="flex items-center justify-center sm:justify-start gap-3 mt-4">
                    {!isEditing ? (
                      <Button size="sm" variant="outline" onClick={() => setIsEditing(true)} className="gap-2">
                        <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                      </Button>
                    ) : (
                      <>
                        <Button size="sm" onClick={handleSave} loading={saving} className="gradient-primary text-white gap-2">
                          <Save className="w-3.5 h-3.5" /> Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setIsEditing(false); setName(user?.name ?? ""); }}>
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {isEditing && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-6 pt-6 border-t border-border">
                  <div className="space-y-1.5 max-w-sm">
                    <Label>Display Name</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Your Writing Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Notes", value: activeNotes, icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10" },
                  { label: "Favorites", value: favoritesCount, icon: Star, color: "text-amber-500", bg: "bg-amber-500/10" },
                  { label: "Words", value: totalWords.toLocaleString(), icon: Sparkles, color: "text-violet-500", bg: "bg-violet-500/10" },
                ].map(({ label, value, icon: Icon, color, bg }) => (
                  <div key={label} className="text-center p-4 rounded-2xl border border-border/60 bg-muted/30">
                    <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mx-auto mb-2`}>
                      <Icon className={`w-5 h-5 ${color}`} />
                    </div>
                    <p className="text-xl font-bold">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Plan */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="border-primary/20 bg-gradient-to-br from-violet-500/5 to-blue-500/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Crown className="w-5 h-5 text-amber-400" />
                    <span className="font-semibold capitalize">{user?.plan} Plan</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {user?.plan === "free" ? "Upgrade to Pro for unlimited AI requests and notes." : "Enjoy unlimited notes and 500 AI requests per month."}
                  </p>
                </div>
                {user?.plan === "free" && (
                  <Button className="gradient-primary text-white shadow-glow shrink-0">Upgrade to Pro</Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AppLayout>
  );
}
