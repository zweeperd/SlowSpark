"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Shield, Eye, EyeOff, Crown, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import type { GatekeepingCriteria, SubscriptionTier, SubscriptionStatus } from "@prisma/client";

interface Props {
  user: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
    subscriptionTier: SubscriptionTier;
    subscriptionStatus: SubscriptionStatus;
    subscriptionEnd: string | null;
    incognitoMode: boolean;
    gatekeepingEnabled: boolean;
    gatekeepingCriteria: GatekeepingCriteria | null;
  };
}

export function SettingsClient({ user }: Props) {
  const router = useRouter();
  const isPremium = user.subscriptionStatus === "ACTIVE";
  const [incognito, setIncognito] = useState(user.incognitoMode);
  const [gatekeeping, setGatekeeping] = useState(user.gatekeepingEnabled);
  const [saving, setSaving] = useState(false);

  async function toggleSetting(key: "incognitoMode" | "gatekeepingEnabled", value: boolean) {
    setSaving(true);
    try {
      await fetch("/api/settings/privacy", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value }),
      });
      if (key === "incognitoMode") setIncognito(value);
      if (key === "gatekeepingEnabled") setGatekeeping(value);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-8 pb-12 flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-stone-900">Settings</h1>

      {/* Account */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          {user.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="h-12 w-12 rounded-full" />
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-stone-900 truncate">{user.name}</p>
            <p className="text-sm text-stone-500 truncate">{user.email}</p>
          </div>
          <Badge variant={isPremium ? "premium" : "secondary"}>
            {user.subscriptionTier}
          </Badge>
        </CardContent>
      </Card>

      {/* Subscription */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Crown size={16} className="text-amber-500" /> Subscription
          </CardTitle>
          <CardDescription>
            {isPremium
              ? `Active ${user.subscriptionTier} plan${user.subscriptionEnd ? ` · renews ${new Date(user.subscriptionEnd).toLocaleDateString()}` : ""}`
              : "Free plan — upgrade for Incognito Mode and more"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isPremium && (
            <Button
              variant="premium"
              className="w-full"
              onClick={() => router.push("/settings/subscription")}
            >
              Upgrade to Premium
            </Button>
          )}
          {isPremium && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/settings/subscription")}
            >
              Manage subscription
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield size={16} className="text-green-500" /> Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {/* Gatekeeping */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium text-stone-800 text-sm">Gatekeeping Filter</p>
                <Badge variant="secondary" className="text-xs">Free</Badge>
              </div>
              <p className="text-xs text-stone-500 mt-1">
                Only be contacted by profiles that meet your criteria. Others can still see your profile but cannot message you.
              </p>
            </div>
            <Switch
              checked={gatekeeping}
              onCheckedChange={(v) => toggleSetting("gatekeepingEnabled", v)}
              disabled={saving}
            />
          </div>

          {/* Incognito */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium text-stone-800 text-sm">
                  {incognito ? <EyeOff size={14} className="inline mr-1" /> : <Eye size={14} className="inline mr-1" />}
                  Incognito Mode
                </p>
                <Badge variant="premium" className="text-xs">Premium</Badge>
              </div>
              <p className="text-xs text-stone-500 mt-1">
                Browse anonymously. Your profile is hidden from everyone except people you explicitly Like.
              </p>
            </div>
            <Switch
              checked={incognito}
              onCheckedChange={(v) => {
                if (!isPremium) {
                  router.push("/settings/subscription");
                  return;
                }
                toggleSetting("incognitoMode", v);
              }}
              disabled={saving}
            />
          </div>
        </CardContent>
      </Card>

      {/* Sign out */}
      <Button
        variant="ghost"
        className="text-red-500 hover:text-red-600 hover:bg-red-50 w-full"
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        <LogOut size={16} />
        Sign out
      </Button>
    </div>
  );
}
