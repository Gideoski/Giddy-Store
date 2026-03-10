'use client';

import { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Filter,
  Loader2,
  Ban,
  CheckCircle2,
  Package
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
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { products as initialProducts } from '@/lib/products';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

export default function AdminProductsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { toast } = useToast();
  const db = useFirestore();

  // Fetch live products from Firestore to merge with static data
  const productsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'products');
  }, [db]);

  const { data: liveProducts, isLoading } = useCollection(productsQuery);

  // Merge static products with live Firestore overrides
  const products = useMemo(() => {
    const merged = [...initialProducts];
    
    // Update existing products with live data or add new ones
    liveProducts?.forEach(live => {
      const index = merged.findIndex(p => p.id === live.id);
      if (index !== -1) {
        merged[index] = { ...merged[index], ...live };
      } else {
        merged.push(live as Product);
      }
    });

    return merged.filter(p => !p.isDeleted); // Filter out logically deleted products
  }, [liveProducts]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    const productRef = doc(db, 'products', id);
    // Logically delete or physically delete
    deleteDocumentNonBlocking(productRef);
    toast({
      title: "Product Removed",
      description: "The product has been removed from your inventory.",
      variant: "destructive"
    });
  };

  const handleToggleStatus = (id: string) => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const nextStatus = product.status === 'Sold Out' ? 'In Stock' : 'Sold Out';
    const productRef = doc(db, 'products', id);
    
    updateDocumentNonBlocking(productRef, { status: nextStatus });

    toast({
      title: "Status Updated",
      description: `${product.name} is now ${nextStatus}.`,
    });
  };

  const handleOpenAddDialog = () => {
    setEditingProduct(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const price = parseFloat(formData.get('price') as string);
    const category = formData.get('category') as string;

    const id = editingProduct?.id || `prod_${Date.now()}`;
    const productRef = doc(db, 'products', id);

    const productData = {
      id,
      name,
      price,
      category,
      updatedAt: new Date().toISOString(),
      status: editingProduct?.status || 'In Stock'
    };

    setDocumentNonBlocking(productRef, productData, { merge: true });

    setTimeout(() => {
      toast({
        title: editingProduct ? "Product Updated" : "Product Added",
        description: `${name} has been saved successfully.`,
      });
      setIsSubmitting(false);
      setIsDialogOpen(false);
    }, 500);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter uppercase text-foreground">Inventory</h1>
          <p className="text-muted-foreground font-medium italic">Manage stock and pricing for BWS.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button className="gap-2 font-bold uppercase italic text-xs" onClick={handleOpenAddDialog}>
            <Plus className="h-4 w-4" /> Add Item
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle className="font-black italic uppercase tracking-tighter text-2xl">
                    {editingProduct ? 'Edit Product' : 'New Product'}
                  </DialogTitle>
                  <DialogDescription className="italic font-medium">
                    {editingProduct ? 'Update details for this item.' : 'Enter details for the new drop.'}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Product Name</Label>
                    <Input 
                      id="name" 
                      name="name" 
                      placeholder="BWS ITEM NAME" 
                      required 
                      defaultValue={editingProduct?.name || ''} 
                      className="font-bold uppercase italic"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="price" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Price (₦)</Label>
                      <Input 
                        id="price" 
                        name="price" 
                        type="number" 
                        placeholder="25000" 
                        required 
                        defaultValue={editingProduct?.price || ''}
                        className="font-bold italic"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="category" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Category</Label>
                      <Input 
                        id="category" 
                        name="category" 
                        placeholder="Tops / Bottoms" 
                        required 
                        defaultValue={editingProduct?.category || ''}
                        className="font-bold uppercase italic"
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isSubmitting} className="w-full font-black italic uppercase">
                    {isSubmitting ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                    ) : (
                      editingProduct ? 'Update Product' : 'Add Product'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search catalog..." 
            className="pl-10 font-bold italic"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-xl border-none shadow-xl bg-card overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-xs font-black uppercase italic tracking-widest animate-pulse">Syncing Inventory...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[80px] font-bold uppercase italic text-[10px]">Image</TableHead>
                <TableHead className="font-bold uppercase italic text-[10px]">Product</TableHead>
                <TableHead className="font-bold uppercase italic text-[10px]">Category</TableHead>
                <TableHead className="font-bold uppercase italic text-[10px]">Price</TableHead>
                <TableHead className="font-bold uppercase italic text-[10px]">Status</TableHead>
                <TableHead className="text-right font-bold uppercase italic text-[10px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => {
                const imageId = product.imageId || (product.imageIds && product.imageIds[0]);
                const placeholder = PlaceHolderImages.find(p => p.id === imageId);
                return (
                  <TableRow key={product.id} className="transition-colors hover:bg-muted/10">
                    <TableCell>
                      <div className="relative h-12 w-12 overflow-hidden rounded-md border-2 border-primary/10">
                        {placeholder ? (
                          <Image 
                            src={placeholder.imageUrl} 
                            alt={product.name} 
                            fill 
                            className="object-cover"
                          />
                        ) : (
                          <div className="bg-muted flex h-full w-full items-center justify-center">
                            <Package className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-black italic uppercase tracking-tighter whitespace-pre-wrap">{product.name}</TableCell>
                    <TableCell className="font-bold uppercase text-xs italic text-muted-foreground">{product.category}</TableCell>
                    <TableCell className="font-black italic">₦{product.price.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={product.status === 'Sold Out' ? 'destructive' : 'secondary'} className="font-black italic uppercase text-[10px]">
                        {product.status || 'In Stock'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="gap-2 font-bold uppercase italic text-xs" onClick={() => handleEdit(product)}>
                            <Edit className="h-4 w-4" /> Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="gap-2 font-bold uppercase italic text-xs" 
                            onClick={() => handleToggleStatus(product.id)}
                          >
                            {product.status === 'Sold Out' ? (
                              <><CheckCircle2 className="h-4 w-4 text-green-500" /> Set In Stock</>
                            ) : (
                              <><Ban className="h-4 w-4 text-destructive" /> Mark Sold Out</>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="gap-2 text-destructive font-bold uppercase italic text-xs" onClick={() => handleDelete(product.id)}>
                            <Trash2 className="h-4 w-4" /> Delete Product
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <div className="flex flex-col items-center justify-center p-20 text-center">
            <Package className="h-16 w-16 text-muted-foreground opacity-20 mb-4" />
            <h3 className="text-xl font-black italic uppercase tracking-tighter">Empty Catalog</h3>
            <p className="text-sm text-muted-foreground italic font-medium">No products match your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
