import { useState } from 'react';
import { Box, ImageIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { DishViewer } from '@/components/dish-viewer';
import { formatPrice, type Dish } from '@/lib/menu-data';

export function DishDetail({ dish, restaurantName, start3d, onClose }: { dish: Dish; restaurantName: string; start3d: boolean; onClose: () => void }) {
  const [mode, setMode] = useState(start3d ? '3d' : 'photo');
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent className="detail-dialog"><p className="eyebrow pr-6">{restaurantName}</p><div className="flex items-center justify-between gap-4"><DialogTitle className="font-display text-3xl font-normal leading-tight">{dish.name}</DialogTitle><span className="shrink-0 font-medium text-primary">{formatPrice(dish.price)}</span></div><DialogDescription className="text-sm leading-6">{dish.details}</DialogDescription><div className="mb-1 flex gap-2"><Button variant="category" data-active={mode === 'photo'} onClick={() => setMode('photo')}><ImageIcon/>Foto</Button><Button variant="category" data-active={mode === '3d'} onClick={() => setMode('3d')}><Box/>Visualização 3D</Button></div>{mode === 'photo' ? <img className="max-h-80 w-full rounded-md object-cover" src={dish.image} alt={dish.name}/> : <DishViewer dish={dish}/>}<p className="text-xs text-muted-foreground">{dish.category} · Porção individual</p></DialogContent></Dialog>;
}