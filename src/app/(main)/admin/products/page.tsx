'use client';

import { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Loader2,
  Package,
  Layers,
  CheckCircle2,
  XCircle,
  AlertTriangle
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
} from "@/components/ui/alert-dialog";
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { products as initialProducts } from '@/lib/products';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { cn } from '@/lib/utils';

// Multi-variant items where status is per-image
const MULTI_VARIANT_PRODUCT_IDS = ['prod_sweatpants_group', 'prod_shorts_group', 'prod_tees_group'];

export default function AdminProductsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const { toast } = useToast();
  const db = useFirestore();

  const productsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'products');
  }, [db]);

  const { data: liveProducts, isLoading } = useCollection(productsQuery);

  // Merge hardcoded products with live Firestore overrides
  const products = useMemo(() => {
    const merged = [...initialProducts];
    
    liveProducts?.forEach(live => {
      const index = merged.findIndex(p => p.id === live.id);
      if (index !== -1) {
        merged[index] = { ...merged[index], ...live };
      } else {
        merged.push(live as Product);
      }
    });

    // CRITICAL: Filter out products that have the isDeleted flag set in Firestore
    return merged.filter(p => !p.isDeleted);
  }, [liveProducts]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDelete = () => {
    if (!productToDelete) return;
    
    const productRef = doc(db, 'products', productToDelete.id);
    
    // We use setDoc with isDeleted: true instead of deleteDoc 
    // to ensure hardcoded initialProducts can be effectively "hidden"
    setDocumentNonBlocking(productRef, { 
      isDeleted: true,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    
    toast({
      title: "Product Removed",
      description: "Item has been successfully removed from the catalog.",
      variant: "destructive"
    });
    
    setProductToDelete(null);
  };

  const handleToggleGlobalStatus = (id: string) => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const currentStatus = product.status || 'In Stock';
    const nextStatus = currentStatus === 'Sold Out' ? 'In Stock' : 'Sold Out';
    const productRef = doc(db, 'products', id);
    
    setDocumentNonBlocking(productRef, { 
      status: nextStatus,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    toast({
      title: "Status Updated",
      description: `${product.name} is now ${nextStatus}.`,
    });
  };

  const handleToggleVariantStatus = (productId: string, variantIndex: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const currentVariantStatuses = product.variantStatuses || {};
    const currentStatus = currentVariantStatuses[variantIndex] || 'In Stock';
    const nextStatus = currentStatus === 'Sold Out' ? 'In Stock' : 'Sold Out';
    
    const nextVariantStatuses = {
      ...currentVariantStatuses,
      [variantIndex]: nextStatus
    };

    // Special grouping for BWS TEES: IMG 3 and IMG 4 are the same item
    if (productId === 'prod_tees_group' && (variantIndex === 2 || variantIndex === 3)) {
      nextVariantStatuses[2] = nextStatus;
      nextVariantStatuses[3] = nextStatus;
    }

    const productRef = doc(db, 'products', productId);
    setDocumentNonBlocking(productRef, { 
      variantStatuses: nextVariantStatuses,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    toast({
      title: "Variant Status Updated",
      description: `Availability for ${product.name} has been updated.`,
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
      status: editingProduct?.status || 'In Stock',
      isDeleted: false // Reset deletion flag if editing/adding
    };

    setDocumentNonBlocking(productRef, productData, { merge: true });

    setTimeout(() => {
      toast({
        title: editingProduct ? "Product Updated" : "Product Added",
        description: "Your inventory is being synchronized.",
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
          <p className="text-muted-foreground font-medium italic">Manage stock levels for BWS items.</p>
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
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Product Name</Label>
                    <Input id="name" name="name" required defaultValue={editingProduct?.name || ''} className="font-bold uppercase italic"/>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="price" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Price (₦)</Label>
                      <Input id="price" name="price" type="number" required defaultValue={editingProduct?.price || ''} className="font-bold italic"/>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="category" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Category</Label>
                      <Input id="category" name="category" required defaultValue={editingProduct?.category || ''} className="font-bold uppercase italic"/>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isSubmitting} className="w-full font-black italic uppercase">
                    {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Changes'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search catalog..." 
          className="pl-10 font-bold italic"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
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
                <TableHead className="w-[120px] font-bold uppercase italic text-[10px]">Images</TableHead>
                <TableHead className="font-bold uppercase italic text-[10px]">Product</TableHead>
                <TableHead className="font-bold uppercase italic text-[10px]">Category</TableHead>
                <TableHead className="font-bold uppercase italic text-[10px]">Price</TableHead>
                <TableHead className="font-bold uppercase italic text-[10px]">Status</TableHead>
                <TableHead className="text-right font-bold uppercase italic text-[10px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => {
                const imageIds = product.imageIds || (product.imageId ? [product.imageId] : []);
                const isMultiVariant = MULTI_VARIANT_PRODUCT_IDS.includes(product.id);
                
                return (
                  <TableRow key={product.id} className="transition-colors hover:bg-muted/10">
                    <TableCell>
                      <div className="flex -space-x-4 overflow-hidden py-2 hover:space-x-1 transition-all duration-300">
                        {imageIds.map((imgId, idx) => {
                          const placeholder = PlaceHolderImages.find(p => p.id === imgId);
                          const isItemSoldOut = isMultiVariant 
                            ? product.variantStatuses?.[idx] === 'Sold Out' 
                            : product.status === 'Sold Out';

                          return (
                            <div 
                              key={idx} 
                              className={cn(
                                "relative h-12 w-12 overflow-hidden rounded-md border-2 border-background bg-muted shadow-sm",
                                isItemSoldOut && "grayscale opacity-50"
                              )}
                            >
                              {placeholder ? (
                                <Image src={placeholder.imageUrl} alt="" fill className="object-cover" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <Package className="h-4 w-4 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="font-black italic uppercase tracking-tighter whitespace-pre-wrap">{product.name}</TableCell>
                    <TableCell className="font-bold uppercase text-xs italic text-muted-foreground">{product.category}</TableCell>
                    <TableCell className="font-black italic">₦{product.price.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1.5">
                        {isMultiVariant ? (
                          <div className="flex flex-wrap gap-1">
                            {imageIds.map((_, idx) => {
                              // For BWS TEES, IMG 3 and 4 share one status
                              if (product.id === 'prod_tees_group' && idx === 3) return null;

                              const vStatus = product.variantStatuses?.[idx] || 'In Stock';
                              const label = (product.id === 'prod_tees_group' && idx === 2) 
                                ? `IMG 3 & 4` 
                                : `IMG ${idx + 1}`;

                              return (
                                <Badge 
                                  key={idx}
                                  variant={vStatus === 'Sold Out' ? 'destructive' : 'secondary'}
                                  className="cursor-pointer font-black italic uppercase text-[8px] px-1.5"
                                  onClick={() => handleToggleVariantStatus(product.id, idx)}
                                >
                                  {label}: {vStatus === 'Sold Out' ? 'SOLD OUT' : 'IN STOCK'}
                                </Badge>
                              );
                            })}
                          </div>
                        ) : (
                          <Badge 
                            variant={product.status === 'Sold Out' ? 'destructive' : 'secondary'} 
                            className="font-black italic uppercase text-[10px] w-fit cursor-pointer"
                            onClick={() => handleToggleGlobalStatus(product.id)}
                          >
                            {product.status || 'In Stock'}
                          </Badge>
                        )}
                      </div>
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
                          
                          <DropdownMenuSeparator />

                          {isMultiVariant ? (
                            imageIds.map((_, idx) => {
                              // Sync last two images for BWS TEES
                              if (product.id === 'prod_tees_group' && idx === 3) return null;

                              const vStatus = product.variantStatuses?.[idx] || 'In Stock';
                              const label = vStatus === 'Sold Out' ? 'Mark as In Stock' : 'Mark as Sold Out';
                              const variantLabel = (product.id === 'prod_tees_group' && idx === 2) 
                                ? 'IMG 3 & 4' 
                                : `IMG ${idx + 1}`;

                              return (
                                <DropdownMenuItem key={idx} className="gap-2 font-bold uppercase italic text-xs" onClick={() => handleToggleVariantStatus(product.id, idx)}>
                                    <Layers className="h-4 w-4" /> {variantLabel}: {label}
                                </DropdownMenuItem>
                              );
                            })
                          ) : (
                            <DropdownMenuItem className="gap-2 font-bold uppercase italic text-xs" onClick={() => handleToggleGlobalStatus(product.id)}>
                              {product.status === 'Sold Out' ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                              {product.status === 'Sold Out' ? 'Mark as In Stock' : 'Mark as Sold Out'}
                            </DropdownMenuItem>
                          )}

                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="gap-2 text-destructive font-bold uppercase italic text-xs cursor-pointer" 
                            onClick={() => setProductToDelete(product)}
                          >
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
          </div>
        )}
      </div>

      <AlertDialog open={!!productToDelete} onOpenChange={(open) => !open && setProductToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-3 text-destructive mb-2">
              <AlertTriangle className="h-6 w-6" />
              <AlertDialogTitle className="font-black italic uppercase tracking-tighter text-2xl">Confirm Deletion</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="font-medium">
              Are you sure you want to delete <span className="font-bold italic uppercase">"{productToDelete?.name}"</span>? 
              This action cannot be undone and the item will be permanently removed from the catalog.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-bold uppercase italic">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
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
