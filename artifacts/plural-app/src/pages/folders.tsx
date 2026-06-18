import { useState } from "react";
import { useListFolders, useCreateFolder, useUpdateFolder, useDeleteFolder, getListFoldersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Edit, Loader2, Folder as FolderIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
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

const folderSchema = z.object({
  name: z.string().min(1, { message: "Le nom est requis" }),
  color: z.string().optional(),
});

export default function Folders() {
  const { data: folders, isLoading } = useListFolders();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<any>(null);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dossiers</h1>
          <p className="text-muted-foreground mt-1">Organisez vos membres et vos notes.</p>
        </div>
        
        <FolderDialog 
          open={isDialogOpen} 
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) setEditingFolder(null);
          }} 
          folder={editingFolder}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !folders || folders.length === 0 ? (
        <Card className="bg-card/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <FolderIcon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Aucun dossier</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
              Créez des dossiers pour grouper vos membres par système, subsystem, etc.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>Créer un dossier</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {folders.map((folder) => (
            <FolderCard 
              key={folder.id} 
              folder={folder} 
              onEdit={() => {
                setEditingFolder(folder);
                setIsDialogOpen(true);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FolderCard({ folder, onEdit }: { folder: any, onEdit: () => void }) {
  const deleteFolder = useDeleteFolder();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = () => {
    deleteFolder.mutate({ id: folder.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListFoldersQueryKey() });
        toast({ title: "Dossier supprimé" });
      }
    });
  };

  return (
    <Card className="bg-card border-card-border hover:border-primary/50 transition-colors group">
      <CardContent className="p-4 flex flex-col h-full">
        <div className="flex items-start justify-between mb-4">
          <div 
            className="w-10 h-10 rounded-md flex items-center justify-center"
            style={{ backgroundColor: folder.color ? `${folder.color}20` : 'var(--primary-20)' }}
          >
            <FolderIcon 
              className="w-5 h-5" 
              style={{ color: folder.color || 'var(--primary)' }} 
            />
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={onEdit}>
              <Edit className="w-3.5 h-3.5" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Supprimer {folder.name} ?</AlertDialogTitle>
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
        </div>
        <h3 className="font-semibold text-lg line-clamp-1">{folder.name}</h3>
      </CardContent>
    </Card>
  );
}

function FolderDialog({ open, onOpenChange, folder }: { open: boolean, onOpenChange: (open: boolean) => void, folder: any }) {
  const createFolder = useCreateFolder();
  const updateFolder = useUpdateFolder();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const isEditing = !!folder;

  const form = useForm<z.infer<typeof folderSchema>>({
    resolver: zodResolver(folderSchema),
    defaultValues: {
      name: "",
      color: "#9b87f5",
    },
  });

  if (open && folder && form.getValues("name") !== folder.name) {
    form.reset({
      name: folder.name,
      color: folder.color || "#9b87f5",
    });
  } else if (open && !folder && form.getValues("name") !== "") {
    form.reset({ name: "", color: "#9b87f5" });
  }

  const onSubmit = (values: z.infer<typeof folderSchema>) => {
    const action = isEditing 
      ? updateFolder.mutateAsync({ id: folder.id, data: values })
      : createFolder.mutateAsync({ data: values });

    action.then(() => {
      queryClient.invalidateQueries({ queryKey: getListFoldersQueryKey() });
      toast({ title: isEditing ? "Dossier modifié" : "Dossier créé" });
      onOpenChange(false);
    }).catch(() => {
      toast({ title: "Erreur", variant: "destructive" });
    });
  };

  const isPending = createFolder.isPending || updateFolder.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!isEditing && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nouveau
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Modifier le dossier" : "Nouveau dossier"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du dossier</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom" {...field} />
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
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {isEditing ? "Enregistrer" : "Créer"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
