
'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { Loader2, Inbox, Mail, Calendar, User, Trash2, AlertTriangle } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const formatDateTime = (dateString: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (email: string) => {
  if (!email) return '?';
  return email.substring(0, 2).toUpperCase();
};

export default function FeedbackClient() {
  const db = useFirestore();
  const { toast } = useToast();
  const [feedbackToDelete, setFeedbackToDelete] = useState<any | null>(null);

  const feedbackQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'feedback'), orderBy('submissionDate', 'desc'));
  }, [db]);

  const { data: feedback, isLoading } = useCollection(feedbackQuery);

  const handleDeleteConfirm = () => {
    if (!feedbackToDelete) return;
    const docRef = doc(db, 'feedback', feedbackToDelete.id);
    deleteDocumentNonBlocking(docRef);
    toast({
      title: "Feedback Deleted",
      description: "The feedback record has been removed.",
      variant: "destructive"
    });
    setFeedbackToDelete(null);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center p-12">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground italic">Loading Feedback...</p>
      </div>
    );
  }
  
  return (
      <div className="space-y-4">
        {feedback && feedback.length > 0 ? (
          <div className="grid gap-4">
            {feedback.map(item => (
              <Card key={item.id} className="border-none shadow-md overflow-hidden bg-card transition-all hover:shadow-lg group">
                <CardContent className="p-6">
                  <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border-2 border-primary/10">
                        <AvatarFallback className="bg-primary text-primary-foreground font-black italic">
                          {getInitials(item.email)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-black italic uppercase tracking-tight flex items-center gap-1">
                          <User className="h-3 w-3" /> {item.email || 'Anonymous'}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {formatDateTime(item.submissionDate)}
                        </span>
                      </div>
                    </div>

                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => setFeedbackToDelete(item)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="rounded-lg bg-muted/30 p-4 border border-border/50">
                    <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap text-foreground italic">
                      "{item.message}"
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card p-20 text-center">
            <Inbox className="mx-auto h-16 w-16 text-muted-foreground opacity-20 mb-4" />
            <h3 className="text-2xl font-black italic uppercase tracking-tighter">Inbox Empty</h3>
            <p className="mt-2 text-sm text-muted-foreground font-medium italic">
              No customer feedback has been received yet.
            </p>
          </div>
        )}

        {/* Controlled AlertDialog outside the loop to prevent UI freezing */}
        <AlertDialog open={!!feedbackToDelete} onOpenChange={(open) => !open && setFeedbackToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <div className="flex items-center gap-3 text-destructive mb-2">
                <AlertTriangle className="h-6 w-6" />
                <AlertDialogTitle className="font-black italic uppercase tracking-tighter text-2xl">Delete Feedback?</AlertDialogTitle>
              </div>
              <AlertDialogDescription className="font-medium">
                Are you sure you want to delete this feedback? 
                This action cannot be undone and will permanently remove this record from the dashboard.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="font-bold uppercase italic">Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDeleteConfirm}
                className="bg-destructive hover:bg-destructive/90 font-bold uppercase italic"
              >
                Delete Permanently
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
  );
}
