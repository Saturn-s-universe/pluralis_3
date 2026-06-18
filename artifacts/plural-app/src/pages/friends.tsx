import { useState } from "react";
import { useListFriends, useCreateFriend, useUpdateFriend, useDeleteFriend, getListFriendsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Edit, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";

const friendSchema = z.object({
  name: z.string().min(1, { message: "Le nom est requis" }),
  description: z.string().optional(),
});

export default function Friends() {
  const { data: friends, isLoading } = useListFriends();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFriend, setEditingFriend] = useState<any>(null);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Amis</h1>
          <p className="text-muted-foreground mt-1">Personnes de confiance en dehors du système.</p>
        </div>
        
        <FriendDialog 
          open={isDialogOpen} 
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) setEditingFriend(null);
          }} 
          friend={editingFriend}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !friends || friends.length === 0 ? (
        <Card className="bg-card/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <UserPlus className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Aucun ami ajouté</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
              Gardez une trace des personnes extérieures qui connaissent votre système ou qui comptent pour vous.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>Ajouter un ami</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {friends.map((friend) => (
            <FriendCard 
              key={friend.id} 
              friend={friend} 
              onEdit={() => {
                setEditingFriend(friend);
                setIsDialogOpen(true);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function UserPlus(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>;
}

function FriendCard({ friend, onEdit }: { friend: any, onEdit: () => void }) {
  const deleteFriend = useDeleteFriend();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = () => {
    deleteFriend.mutate({ id: friend.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListFriendsQueryKey() });
        toast({ title: "Ami supprimé" });
      }
    });
  };

  return (
    <Card className="bg-card border-card-border">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-xl">{friend.name}</CardTitle>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={onEdit}>
            <Edit className="w-4 h-4" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer {friend.name} ?</AlertDialogTitle>
                <AlertDialogDescription>Cette action est irréversible.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent>
        {friend.description ? (
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{friend.description}</p>
        ) : (
          <p className="text-sm text-muted-foreground italic">Aucune description</p>
        )}
      </CardContent>
    </Card>
  );
}

function FriendDialog({ open, onOpenChange, friend }: { open: boolean, onOpenChange: (open: boolean) => void, friend: any }) {
  const createFriend = useCreateFriend();
  const updateFriend = useUpdateFriend();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const isEditing = !!friend;

  const form = useForm<z.infer<typeof friendSchema>>({
    resolver: zodResolver(friendSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  // Update form when friend prop changes
  if (open && friend && form.getValues("name") !== friend.name) {
    form.reset({
      name: friend.name,
      description: friend.description || "",
    });
  } else if (open && !friend && form.getValues("name") !== "") {
    form.reset({ name: "", description: "" });
  }

  const onSubmit = (values: z.infer<typeof friendSchema>) => {
    const action = isEditing 
      ? updateFriend.mutateAsync({ id: friend.id, data: values })
      : createFriend.mutateAsync({ data: values });

    action.then(() => {
      queryClient.invalidateQueries({ queryKey: getListFriendsQueryKey() });
      toast({ title: isEditing ? "Ami modifié" : "Ami ajouté" });
      onOpenChange(false);
    }).catch(() => {
      toast({ title: "Erreur", variant: "destructive" });
    });
  };

  const isPending = createFriend.isPending || updateFriend.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!isEditing && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Ajouter un ami
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Modifier l'ami" : "Nouvel ami"}</DialogTitle>
          <DialogDescription>
            Ajoutez quelqu'un de votre entourage.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom / Surnom</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optionnel)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Ce qu'ils savent, relation, etc." className="resize-y" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {isEditing ? "Enregistrer" : "Ajouter"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
