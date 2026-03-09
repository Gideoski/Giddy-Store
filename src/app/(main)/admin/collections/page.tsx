'use client';

import { useState } from 'react';
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Layers,
  ExternalLink,
  Inbox
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

// Resetting collections for a fresh start
const initialCollections: any[] = [];

export default function AdminCollectionsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [collections, setCollections] = useState(initialCollections);
  const { toast } = useToast();
  const router = useRouter();

  const filteredCollections = collections.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    setCollections(prev => prev.filter(c => c.id !== id));
    toast({
      title: "Collection Removed",
      description: "The collection has been deleted.",
      variant: "destructive"
    });
  };

  const handleCreate = () => {
    toast({
      title: "Create Collection",
      description: "In a real app, this would open the collection builder.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Collections</h1>
          <p className="text-muted-foreground">Group your products into curated categories.</p>
        </div>
        <Button className="gap-2" onClick={handleCreate}>
          <Plus className="h-4 w-4" /> Create Collection
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search collections..." 
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="rounded-md border bg-card">
        {collections.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Collection Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Product Count</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCollections.map((collection) => (
                <TableRow key={collection.id}>
                  <TableCell className="font-bold uppercase italic tracking-tighter text-foreground">
                    {collection.name}
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-muted-foreground">
                    {collection.description}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono">
                      {collection.count} Items
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={collection.status === 'Active' ? 'default' : 'secondary'}>
                      {collection.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        title="View on Store"
                        onClick={() => router.push('/products')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="gap-2" onClick={() => toast({ title: "Edit", description: `Editing ${collection.name}...` })}>
                            <Edit className="h-4 w-4" /> Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2" onClick={() => toast({ title: "Manage", description: "Opening product selection..." })}>
                            <Layers className="h-4 w-4" /> Manage Products
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleDelete(collection.id)}>
                            <Trash2 className="h-4 w-4" /> Delete Collection
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Inbox className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Collections Found</h3>
            <p className="text-muted-foreground mb-4">You haven't created any product collections yet.</p>
            <Button onClick={handleCreate} variant="outline" size="sm">Create First Collection</Button>
          </div>
        )}
      </div>
    </div>
  );
}
