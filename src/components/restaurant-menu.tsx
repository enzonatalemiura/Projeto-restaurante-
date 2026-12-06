import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Box, MapPin, QrCode, Search, SearchX, Download } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { MenuShell } from '@/components/menu-shell';
import { DishDetail } from '@/components/dish-detail';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { categories, filterDishes, formatPrice, type Dish, type Restaurant } from '@/lib/menu-data';

function DishCard({ dish, onSelect }: { dish: Dish; onSelect: (dish: Dish, start3d: boolean) => void }) {
  return <article className="min-w-0"><Button variant="ghost" className="h-auto w-full overflow-hidden p-0" onClick={() => onSelect(dish, false)} aria-label={`Ver detalhes de ${dish.name}`}><img className="dish-photo" src={dish.image} alt={dish.name} loading="lazy"/></Button><div className="mt-4 flex items-start justify-between gap-3"><h3 className="dish-name">{dish.name}</h3><span className="mt-1 shrink-0 text-sm font-medium text-primary">{formatPrice(dish.price)}</span></div><p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">{dish.description}</p><Button className="mt-4" variant="subtle" onClick={() => onSelect(dish, true)}><Box strokeWidth={1.4}/>Ver em 3D</Button></article>;
}
export function RestaurantMenu({ restaurant }: { restaurant: Restaurant }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todos');
  const [selection, setSelection] = useState<{ dish: Dish; start3d: boolean } | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [origin, setOrigin] = useState('');
  useEffect(() => { setOrigin(window.location.origin); }, []);
  const filtered = filterDishes(restaurant.dishes, query, category);
  const url = `${origin}/r/${restaurant.slug}`;
  function downloadQR() {
    const svg = document.querySelector('[data-restaurant-qr] svg');
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = objectUrl; link.download = `qr-${restaurant.slug}.svg`; link.click(); setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
  return <MenuShell><main className="site-width"><div className="flex items-center justify-between py-6"><Button variant="ghost" asChild className="-ml-3"><Link to="/"><ArrowLeft/>Restaurantes</Link></Button><Button variant="subtle" onClick={() => setQrOpen(true)}><QrCode/>QR Code</Button></div><img src={restaurant.cover} className="menu-cover" alt={`Capa do ${restaurant.name}`}/><div className="flex flex-wrap items-end justify-between gap-4 py-8"><div><span className="eyebrow">{restaurant.cuisine}</span><h1 className="page-title mt-3">{restaurant.name}</h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">{restaurant.description}</p></div><p className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="size-4"/>{restaurant.location}</p></div><div className="sticky top-0 z-10 border-y bg-background py-4"><div className="flex flex-col-reverse gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="flex gap-2 overflow-x-auto pb-1" aria-label="Categorias">{['Todos', ...categories].map(c => <Button key={c} variant="category" data-active={category === c} aria-pressed={category === c} className="shrink-0" onClick={() => setCategory(c)}>{c}</Button>)}</div><div className="relative w-full lg:w-64"><Search className="absolute left-3.5 top-3.5 size-4 text-muted-foreground"/><input className="search-field" aria-label="Buscar prato" placeholder="Buscar um prato…" value={query} onChange={event => setQuery(event.target.value)}/></div></div></div>
    {filtered.length === 0 ? <div className="py-20 text-center"><SearchX className="mx-auto mb-4 size-9 text-muted-foreground" strokeWidth={1.2}/><h2 className="font-display text-2xl">Nenhum prato encontrado</h2><p className="mt-3 text-sm text-muted-foreground">Tente outro nome ou escolha uma categoria diferente.</p><Button variant="subtle" className="mt-5" onClick={() => { setCategory('Todos'); setQuery(''); }}>Limpar busca e filtros</Button></div> : <div className="space-y-12 py-9">{categories.map(c => { const dishes = filtered.filter(d => d.category === c); return dishes.length ? <section key={c}><div className="mb-6 flex items-center gap-3"><h2 className="font-display text-2xl">{c}</h2><span className="text-xs text-muted-foreground">{dishes.length.toString().padStart(2, '0')}</span></div><div className="grid gap-x-7 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{dishes.map(d => <DishCard key={d.id} dish={d} onSelect={(dish, start3d) => setSelection({ dish, start3d })}/>)}</div></section> : null; })}</div>}
  </main>{selection && <DishDetail key={selection.dish.id} dish={selection.dish} start3d={selection.start3d} restaurantName={restaurant.name} onClose={() => setSelection(null)}/>}<Dialog open={qrOpen} onOpenChange={setQrOpen}><DialogContent><DialogTitle className="font-display text-2xl">{restaurant.name}</DialogTitle><DialogDescription>QR Code do cardápio</DialogDescription><div className="qr-code" data-restaurant-qr>{origin && <QRCodeSVG value={url} size={220} level="M"/>}</div><p className="break-all text-center text-xs text-muted-foreground">{url}</p><Button onClick={downloadQR}><Download/>Baixar QR Code</Button></DialogContent></Dialog></MenuShell>;
}