import { createFileRoute, redirect } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import { z } from 'zod';
import { ArrowDown, Utensils } from 'lucide-react';
import { MenuShell, RestaurantCard } from '@/components/menu-shell';
import { restaurants, homeCover } from '@/lib/menu-data';

export const Route = createFileRoute('/')({
  validateSearch: zodValidator(z.object({ restaurant: z.string().optional() })),
  beforeLoad: ({ search }) => {
    if (search.restaurant?.trim()) throw redirect({ to: '/r/$slug', params: { slug: search.restaurant.trim() } });
  },
  head: () => ({ meta: [
    { title: 'Escolha um restaurante | à mesa' },
    { name: 'description', content: 'Encontre sua próxima boa mesa. Conheça Café Aurora, Oliva Bistrô e Nori e explore seus cardápios digitais.' },
    { property: 'og:title', content: 'Escolha um restaurante | à mesa' },
    { property: 'og:description', content: 'Três restaurantes, sabores diferentes e uma boa experiência à mesa.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});
function Index() {
  return <MenuShell><main className="site-width"><div className="intro"><div className="eyebrow mb-4 flex items-center gap-2"><span className="h-px w-5 bg-primary"/>BOAS ESCOLHAS, BONS SABORES</div><h1 className="page-title">Escolha um restaurante</h1><p className="mt-4 text-sm leading-6 text-muted-foreground">Cada mesa tem uma história. Encontre a sua próxima experiência.</p></div><img className="table-cover" src={homeCover} alt="Burrata fresca e massa artesanal em uma mesa de restaurante" fetchPriority="high"/><section className="pb-2 pt-9"><div className="mb-6 flex items-center justify-between"><div className="flex items-center gap-3"><h2 className="font-display text-2xl">À sua escolha</h2><span className="text-xs text-muted-foreground">03 restaurantes</span></div><ArrowDown className="size-4 text-muted-foreground" strokeWidth={1.4}/></div><div className="grid gap-6 md:grid-cols-3">{restaurants.map(r => <RestaurantCard key={r.slug} restaurant={r}/>)}</div></section><div className="section-rule mt-10 flex items-center justify-center gap-3"><Utensils className="size-4 text-primary" strokeWidth={1.3}/><p className="font-display text-sm text-muted-foreground">Ingredientes de verdade. Experiências para lembrar.</p></div></main></MenuShell>;
}
