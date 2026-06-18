import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useListAlters, useCreateAlter, getListAltersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, Search, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";

const createSchema = z.object({
  name: z.string().min(1, { message: "Le nom est requis" }),
  pronouns: z.string().optional(),
  role: z.string().optional(),
  color: z.string().optional(),
});

export default function Members() {
  const { data: alters, isLoading } = useListAlters();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const filteredAlters = alters?.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (a.role && a.role.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Membres</h1>
          <p className="text-muted-foreground mt-1">Gérez les membres de votre système.</p>
        </div>
        
        <CreateAlterDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Rechercher par nom ou rôle..." 
          className="pl-9 max-w-md bg-card/50"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filteredAlters.length === 0 ? (
        <Card className="bg-card/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Plus className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Aucun membre trouvé</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
              {searchTerm ? "Essayez une autre recherche." : "Commencez par ajouter le premier membre de votre système."}
            </p>
            {!searchTerm && (
              <Button onClick={() => setIsDialogOpen(true)}>Ajouter un membre</Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAlters.map((alter) => (
            <Link key={alter.id} href={`/membres/${alter.id}`}>
              <Card className="bg-card border-card-border hover:border-primary/50 transition-all cursor-pointer hover:shadow-md hover:shadow-primary/5 h-full group">
                <CardContent className="p-5 flex items-start gap-4">
                  <div 
                    className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-medium shrink-0"
                    style={{ 
                      backgroundColor: alter.color ? `${alter.color}20` : 'var(--primary-20)',
                      color: alter.color || 'var(--primary)',
                      border: `1px solid ${alter.color ? `${alter.color}40` : 'var(--primary-40)'}`
                    }}
                  >
                    {alter.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold truncate group-hover:text-primary transition-colors">
                      {alter.name}
                    </h3>
                    {alter.pronouns && (
                      <p className="text-sm text-muted-foreground truncate">{alter.pronouns}</p>
                    )}
                    {alter.role && (
                      <div className="mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
                        {alter.role}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function CreateAlterDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const createAlter = useCreateAlter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof createSchema>>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      name: "",
      pronouns: "",
      role: "",
      color: "#9b87f5",
    },
  });

  const onSubmit = (values: z.infer<typeof createSchema>) => {
    createAlter.mutate({ data: values }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAltersQueryKey() });
        toast({ title: "Membre ajouté", description: "Le membre a été ajouté au système." });
        form.reset();
        onOpenChange(false);
      },
      onError: () => {
        toast({ title: "Erreur", description: "Impossible d'ajouter le membre.", variant: "destructive" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Ajouter
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Nouveau membre</DialogTitle>
          <DialogDescription>
            Ajoutez un nouveau membre à votre système. Vous pourrez détailler son profil plus tard.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom du membre" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="pronouns"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pronoms</FormLabel>
                    <FormControl>
                      <Input placeholder="ex: il/lui" {...field} />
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
                    <FormLabel>Rôle</FormLabel>
                    <FormControl>
                      <Input placeholder="ex: Protecteur" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Couleur</FormLabel>
                  <FormControl>
                    <div className="flex gap-2">
                      <Input type="color" className="w-12 h-10 p-1 cursor-pointer" {...field} />
                      <Input type="text" className="flex-1" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={createAlter.isPending}>
                {createAlter.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Créer le profil
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
