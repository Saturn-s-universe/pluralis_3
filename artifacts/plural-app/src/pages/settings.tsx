import { useState } from "react";
import { useGetMe } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { User, Settings as SettingsIcon } from "lucide-react";

export default function Settings() {
  const { data: user } = useGetMe();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Paramètres</h1>
        <p className="text-muted-foreground mt-1">Gérez votre compte et vos préférences.</p>
      </div>

      <Card className="bg-card border-card-border">
        <CardHeader>
          <div className="flex items-center gap-2 mb-1">
            <User className="w-5 h-5 text-primary" />
            <CardTitle>Profil</CardTitle>
          </div>
          <CardDescription>Informations de votre compte</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Nom du système</Label>
            <Input value={user?.systemName || ""} disabled className="bg-background/50" />
            <p className="text-xs text-muted-foreground">La modification du nom sera bientôt disponible.</p>
          </div>
          
          <div className="space-y-2">
            <Label>Nom d'utilisateur</Label>
            <Input value={user?.username || ""} disabled className="bg-background/50" />
          </div>
          
          <div className="space-y-2">
            <Label>Adresse email</Label>
            <Input value={user?.email || ""} disabled className="bg-background/50" />
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-card border-card-border">
        <CardHeader>
          <div className="flex items-center gap-2 mb-1">
            <SettingsIcon className="w-5 h-5 text-primary" />
            <CardTitle>Préférences</CardTitle>
          </div>
          <CardDescription>Bientôt disponible</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Les paramètres de thème, d'exportation de données et de confidentialité arriveront dans une future mise à jour.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
