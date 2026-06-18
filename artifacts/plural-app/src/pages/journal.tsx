import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, subMonths, addMonths } from "date-fns";
import { fr } from "date-fns/locale";
import { 
  useListJournalEntries, 
  useGetJournalEntry, 
  useUpsertJournalEntry, 
  getListJournalEntriesQueryKey,
  getGetJournalEntryQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Loader2, Plus, X, Calendar as CalendarIcon, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Journal() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  const monthString = format(currentDate, 'yyyy-MM');
  const dateString = format(selectedDate, 'yyyy-MM-dd');
  
  // List entries for the month to show indicators
  const { data: monthEntries, isLoading: isMonthLoading } = useListJournalEntries({ month: monthString });
  
  // Get specific entry for selected day
  const { data: dayEntry, isLoading: isDayLoading } = useGetJournalEntry(dateString);
  
  const upsertEntry = useUpsertJournalEntry();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  
  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  const entryForSelectedDay = dayEntry;

  // Form states for the selected day
  const [newFeeling, setNewFeeling] = useState("");
  const [newAppointment, setNewAppointment] = useState("");
  const [newTodo, setNewTodo] = useState("");

  const feelings = entryForSelectedDay?.feelings || [];
  const appointments = entryForSelectedDay?.appointments || [];
  const todos = entryForSelectedDay?.todos || [];

  const handleUpdate = (updatedData: any) => {
    upsertEntry.mutate({
      data: {
        date: dateString,
        ...updatedData
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetJournalEntryQueryKey(dateString) });
        queryClient.invalidateQueries({ queryKey: getListJournalEntriesQueryKey() });
      }
    });
  };

  const addFeeling = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ((e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') || !newFeeling.trim()) return;
    handleUpdate({ feelings: [...feelings, newFeeling.trim()], appointments, todos });
    setNewFeeling("");
  };

  const removeFeeling = (index: number) => {
    const newFeelings = [...feelings];
    newFeelings.splice(index, 1);
    handleUpdate({ feelings: newFeelings, appointments, todos });
  };

  const addAppointment = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ((e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') || !newAppointment.trim()) return;
    handleUpdate({ feelings, appointments: [...appointments, newAppointment.trim()], todos });
    setNewAppointment("");
  };

  const removeAppointment = (index: number) => {
    const newAppointments = [...appointments];
    newAppointments.splice(index, 1);
    handleUpdate({ feelings, appointments: newAppointments, todos });
  };

  const addTodo = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ((e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') || !newTodo.trim()) return;
    handleUpdate({ feelings, appointments, todos: [...todos, { text: newTodo.trim(), done: false }] });
    setNewTodo("");
  };

  const toggleTodo = (index: number) => {
    const newTodos = [...todos];
    newTodos[index] = { ...newTodos[index], done: !newTodos[index].done };
    handleUpdate({ feelings, appointments, todos: newTodos });
  };

  const removeTodo = (index: number) => {
    const newTodos = [...todos];
    newTodos.splice(index, 1);
    handleUpdate({ feelings, appointments, todos: newTodos });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Journal</h1>
        <p className="text-muted-foreground mt-1">Suivez vos journées et votre ressenti.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Calendar Side */}
        <Card className="lg:col-span-5 xl:col-span-4 bg-card border-card-border h-fit">
          <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border">
            <Button variant="ghost" size="icon" onClick={handlePrevMonth}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <CardTitle className="capitalize text-lg">
              {format(currentDate, "MMMM yyyy", { locale: fr })}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={handleNextMonth}>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(day => (
                <div key={day} className="text-xs font-medium text-muted-foreground py-1">{day}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {/* Padding for first day of month (approximate for simplicity in this mockup, assumes Monday start is desired) */}
              {Array.from({ length: (startOfMonth(currentDate).getDay() + 6) % 7 }).map((_, i) => (
                <div key={`empty-${i}`} className="h-10 rounded-md" />
              ))}
              
              {daysInMonth.map(day => {
                const dayStr = format(day, 'yyyy-MM-dd');
                const hasEntry = monthEntries?.some((e: any) => e.date === dayStr);
                const isSelected = isSameDay(day, selectedDate);
                
                return (
                  <button
                    key={dayStr}
                    onClick={() => {
                      setSelectedDate(day);
                      if (!isSameMonth(day, currentDate)) {
                        setCurrentDate(day);
                      }
                    }}
                    className={`
                      h-10 rounded-md flex flex-col items-center justify-center relative text-sm transition-all
                      ${isSelected ? 'bg-primary text-primary-foreground font-semibold' : 'hover:bg-accent/20'}
                    `}
                  >
                    {format(day, 'd')}
                    {hasEntry && !isSelected && (
                      <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Day Details Side */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <Card className="bg-card border-card-border">
            <CardHeader className="pb-4 border-b border-border">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-primary" />
                <CardTitle className="capitalize">
                  {format(selectedDate, "EEEE d MMMM yyyy", { locale: fr })}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-8 relative">
              {isDayLoading && (
                <div className="absolute inset-0 bg-card/50 backdrop-blur-sm flex items-center justify-center z-10">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              )}

              {/* Feelings Section */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Ressenti de la journée</Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {feelings.map((feeling: string, i: number) => (
                    <div key={i} className="bg-primary/20 text-primary-foreground px-3 py-1 rounded-full text-sm flex items-center gap-1 border border-primary/30">
                      {feeling}
                      <button onClick={() => removeFeeling(i)} className="hover:text-destructive transition-colors ml-1">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Comment vous sentez-vous ?" 
                    value={newFeeling}
                    onChange={(e) => setNewFeeling(e.target.value)}
                    onKeyDown={addFeeling}
                    className="max-w-sm"
                  />
                  <Button variant="secondary" onClick={addFeeling}><Plus className="w-4 h-4" /></Button>
                </div>
              </div>

              {/* Appointments Section */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Rendez-vous / Événements</Label>
                <ul className="space-y-2 mb-3">
                  {appointments.map((apt: string, i: number) => (
                    <li key={i} className="flex items-center justify-between bg-background/50 p-2 px-3 rounded-md border border-border">
                      <span className="text-sm">{apt}</span>
                      <button onClick={() => removeAppointment(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                  {appointments.length === 0 && (
                    <li className="text-sm text-muted-foreground italic">Aucun événement prévu.</li>
                  )}
                </ul>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Ajouter un événement..." 
                    value={newAppointment}
                    onChange={(e) => setNewAppointment(e.target.value)}
                    onKeyDown={addAppointment}
                    className="max-w-sm"
                  />
                  <Button variant="secondary" onClick={addAppointment}><Plus className="w-4 h-4" /></Button>
                </div>
              </div>

              {/* Todos Section */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Tâches</Label>
                <ul className="space-y-2 mb-3">
                  {todos.map((todo: any, i: number) => (
                    <li key={i} className={`flex items-center justify-between p-2 px-3 rounded-md border transition-colors ${todo.done ? 'bg-primary/5 border-primary/20' : 'bg-background/50 border-border'}`}>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => toggleTodo(i)} 
                          className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${todo.done ? 'bg-primary border-primary text-primary-foreground' : 'border-input hover:border-primary/50'}`}
                        >
                          {todo.done && <Check className="w-3.5 h-3.5" />}
                        </button>
                        <span className={`text-sm ${todo.done ? 'line-through text-muted-foreground' : ''}`}>{todo.text}</span>
                      </div>
                      <button onClick={() => removeTodo(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                  {todos.length === 0 && (
                    <li className="text-sm text-muted-foreground italic">Aucune tâche prévue.</li>
                  )}
                </ul>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Ajouter une tâche..." 
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    onKeyDown={addTodo}
                    className="max-w-sm"
                  />
                  <Button variant="secondary" onClick={addTodo}><Plus className="w-4 h-4" /></Button>
                </div>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
