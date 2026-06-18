import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { 
  useGetAlter, 
  useUpdateAlter, 
  useDeleteAlter, 
  getGetAlterQueryKey,
  getListAltersQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save, Trash2, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const updateSchema = z.object({
  name: z.string().min(1, { message: "Le nom est requis" }),
  pronouns: z.string().nullable().optional(),
  role: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
});

export default function MemberDetail() {
  const { id } = useParams();
  const alterId = Number(id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: alter, isLoading, isError } = useGetAlter(alterId, { 
    query: { enabled: !!alterId && !isNaN(alterId) } 
  });
  
  const updateAlter = useUpdateAlter();
  const deleteAlter = useDeleteAlter();

  const form = useForm<z.infer<typeof updateSchema>>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      name: "",
      pronouns: "",
      role: "",
      description: "",
      color: "#9b87f5",
    },
  });

  useEffect(() => {
    if (alter) {
      form.reset({
        name: alter.name,
        pronouns: alter.pronouns || "",
        role: alter.role || "",
        description: alter.description || "",
        color: alter.color || "#9b87f5",
      });
    }
  }, [alter, form]);

  if (isError || isNaN(alterId)) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
        <h2 className="text-xl font-semibold">Membre introuvable</h2>
        <Button onClick={() => setLocation("/membres")}>Retour à la liste</Button>
      </div>
    );
  }

  if (isLoading || !alter) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const onSubmit = (values: z.infer<typeof updateSchema>) => {
    updateAlter.mutate({ 
      id: alterId, 
      data: {
        ...values,
        pronouns: values.pronouns || null,
        role: values.role || null,
        description: values.description || null,
        color: values.color || null,
      } 
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAlterQueryKey(alterId) });
        queryClient.invalidateQueries({ queryKey: getListAltersQueryKey() });
        toast({ title: "Modifications enregistrées" });
      },
      onError: () => {
        toast({ title: "Erreur", description: "Impossible d'enregistrer les modifications.", variant: "destructive" });
      }
    });
  };

  const handleDelete = () => {
    deleteAlter.mutate({ id: alterId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAltersQueryKey() });
        toast({ title: "Membre supprimé" });
        setLocation("/membres");
      },
      onError: () => {
        toast({ title: "Erreur", description: "Impossible de supprimer ce membre.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <Button variant="ghost" className="mb-4 text-muted-foreground" onClick={() => setLocation("/membres")}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Retour
      </Button>

      <div className="flex items-center gap-6 pb-6 border-b border-border">
        <div 
          className="w-24 h-24 rounded-full flex items-center justify-center text-4xl font-medium shrink-0"
          style={{ 
            backgroundColor: form.watch("color") ? `${form.watch("color")}20` : 'var(--primary-20)',
            color: form.watch("color") || 'var(--primary)',
            border: `2px solid ${form.watch("color") ? `${form.watch("color")}40` : 'var(--primary-40)'}`
          }}
        >
          {form.watch("name")?.charAt(0)?.toUpperCase() || "?"}
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{form.watch("name") || "Nouveau"}</h1>
          {form.watch("role") && <p className="text-muted-foreground mt-1">{form.watch("role")}</p>}
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="bg-card border-card-border">
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nom</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="pronouns"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pronoms</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rôle dans le système</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="color"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Couleur associée</FormLabel>
                      <FormControl>
                        <div className="flex gap-2">
                          <Input type="color" className="w-12 h-10 p-1 cursor-pointer" {...field} value={field.value || "#000000"} />
                          <Input type="text" className="flex-1" {...field} value={field.value || ""} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description / Notes</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Notes personnelles, goûts, personnalité..." 
                        className="min-h-[150px] resize-y" 
                        {...field} 
                        value={field.value || ""} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex items-center justify-between pt-4">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" type="button">
                  <Trash2 className="w-4 h-4 mr-2" /> Supprimer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action est irréversible. Le membre "{alter.name}" sera supprimé définitivement de votre système.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Oui, supprimer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button type="submit" disabled={updateAlter.isPending || !form.formState.isDirty}>
              {updateAlter.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Enregistrer
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
