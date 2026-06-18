import { useState } from "react";
import { 
  useListCustomFields, 
  useCreateCustomField, 
  useUpdateCustomField, 
  useDeleteCustomField, 
  getListCustomFieldsQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Edit, Loader2, ListPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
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

const fieldSchema = z.object({
  name: z.string().min(1, { message: "Le nom est requis" }),
  fieldType: z.string().min(1, { message: "Le type est requis" }),
  options: z.string().optional(),
});

export default function CustomFields() {
  const { data: fields, isLoading } = useListCustomFields();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingField, setEditingField] = useState<any>(null);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Champs personnalisés</h1>
          <p className="text-muted-foreground mt-1">Ajoutez des champs supplémentaires aux fiches de membres.</p>
        </div>
        
        <FieldDialog 
          open={isDialogOpen} 
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) setEditingField(null);
          }} 
          field={editingField}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !fields || fields.length === 0 ? (
        <Card className="bg-card/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <ListPlus className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Aucun champ personnalisé</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
              Besoin de traquer l'âge, l'origine, les trigger positifs ou d'autres infos spécifiques ? Créez un champ ici.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>Créer un champ</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fields.map((field) => (
            <FieldCard 
              key={field.id} 
              field={field} 
              onEdit={() => {
                setEditingField(field);
                setIsDialogOpen(true);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FieldCard({ field, onEdit }: { field: any, onEdit: () => void }) {
  const deleteField = useDeleteCustomField();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = () => {
    deleteField.mutate({ id: field.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCustomFieldsQueryKey() });
        toast({ title: "Champ supprimé" });
      }
    });
  };

  const getTypeName = (type: string) => {
    switch(type) {
      case 'text': return 'Texte';
      case 'number': return 'Nombre';
      case 'boolean': return 'Case à cocher (Oui/Non)';
      case 'select': return 'Liste déroulante';
      default: return type;
    }
  };

  return (
    <Card className="bg-card border-card-border group">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-lg">{field.name}</CardTitle>
          <CardDescription>{getTypeName(field.fieldType)}</CardDescription>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
                <AlertDialogTitle>Supprimer {field.name} ?</AlertDialogTitle>
                <AlertDialogDescription>Cette action est irréversible et supprimera les données associées pour tous les membres.</AlertDialogDescription>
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
        {field.fieldType === 'select' && field.options && (
          <div className="text-xs text-muted-foreground">
            Options: {JSON.parse(field.options).join(", ")}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function FieldDialog({ open, onOpenChange, field }: { open: boolean, onOpenChange: (open: boolean) => void, field: any }) {
  const createField = useCreateCustomField();
  const updateField = useUpdateCustomField();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const isEditing = !!field;

  const form = useForm<z.infer<typeof fieldSchema>>({
    resolver: zodResolver(fieldSchema),
    defaultValues: {
      name: "",
      fieldType: "text",
      options: "",
    },
  });

  const watchType = form.watch("fieldType");

  if (open && field && form.getValues("name") !== field.name) {
    let optionsStr = "";
    if (field.options) {
      try { optionsStr = JSON.parse(field.options).join(", "); } catch(e) {}
    }
    form.reset({
      name: field.name,
      fieldType: field.fieldType,
      options: optionsStr,
    });
  } else if (open && !field && form.getValues("name") !== "") {
    form.reset({ name: "", fieldType: "text", options: "" });
  }

  const onSubmit = (values: z.infer<typeof fieldSchema>) => {
    let finalOptions = null;
    if (values.fieldType === 'select' && values.options) {
      finalOptions = JSON.stringify(values.options.split(',').map(s => s.trim()).filter(Boolean));
    }

    const payload = {
      name: values.name,
      fieldType: values.fieldType,
      options: finalOptions
    };

    const action = isEditing 
      ? updateField.mutateAsync({ id: field.id, data: payload })
      : createField.mutateAsync({ data: payload });

    action.then(() => {
      queryClient.invalidateQueries({ queryKey: getListCustomFieldsQueryKey() });
      toast({ title: isEditing ? "Champ modifié" : "Champ créé" });
      onOpenChange(false);
    }).catch(() => {
      toast({ title: "Erreur", variant: "destructive" });
    });
  };

  const isPending = createField.isPending || updateField.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!isEditing && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Créer
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Modifier le champ" : "Nouveau champ personnalisé"}</DialogTitle>
          <DialogDescription>Défini une information supplémentaire visible sur chaque fiche de membre.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du champ</FormLabel>
                  <FormControl>
                    <Input placeholder="ex: Âge, Rôle interne, Origine..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="fieldType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type de donnée</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isEditing}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="text">Texte libre</SelectItem>
                      <SelectItem value="number">Nombre</SelectItem>
                      <SelectItem value="boolean">Case à cocher (Oui/Non)</SelectItem>
                      <SelectItem value="select">Liste déroulante</SelectItem>
                    </SelectContent>
                  </Select>
                  {isEditing && <p className="text-xs text-muted-foreground mt-1">Le type ne peut pas être modifié après création.</p>}
                  <FormMessage />
                </FormItem>
              )}
            />
            {watchType === "select" && (
              <FormField
                control={form.control}
                name="options"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Options</FormLabel>
                    <FormControl>
                      <Input placeholder="Option 1, Option 2, Option 3..." {...field} />
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">Séparez les options par des virgules.</p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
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
