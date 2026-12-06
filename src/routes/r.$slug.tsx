import { createFileRoute, notFound, Link } from '@tanstack/react-router';
import { ArrowLeft, Utensils } from 'lucide-react';
import { getRestaurant } from '@/lib/menu-data';
import { RestaurantMenu } from '@/components/restaurant-menu';
import { MenuShell } from '@/components/menu-shell';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/r/$slug')({
  loader: ({ params }) => {
    const restaurant = getRestaurant(params.slug);
    if (!restaurant) throw notFound();
    return restaurant;
  },
  head: ({ loaderData }) => ({ meta: [
    { title: loaderData ? `${loaderData.name} — Cardápio | à mesa` : 'Restaurante não encontrado | à mesa' },
    { name: 'description', content: loaderData?.description ?? 'Escolha um dos restaurantes disponíveis no à mesa.' },
    { property: 'og:title', content: loaderData ? `${loaderData.name} — Cardápio | à mesa` : 'Restaurante não encontrado | à mesa' },
    { property: 'og:description', content: loaderData?.description ?? 'Escolha um dos restaurantes disponíveis no à mesa.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    ...(!loaderData ? [{ name: 'robots', content: 'noindex' }] : []),
  ] }),
  component: RestaurantPage,
  notFoundComponent: RestaurantNotFound,
});
function RestaurantPage() { return <RestaurantMenu key={Route.useLoaderData().slug} restaurant={Route.useLoaderData()}/>; }
function RestaurantNotFound() {
  return <MenuShell><main className="site-width py-24 text-center"><Utensils className="mx-auto mb-5 size-9 text-primary" strokeWidth={1.3}/><h1 className="page-title">Restaurante não encontrado</h1><p className="mt-4 text-sm text-muted-foreground">Este cardápio não está disponível. Que tal escolher outra mesa?</p><Button asChild className="mt-6"><Link to="/"><ArrowLeft/>Ver restaurantes</Link></Button></main></MenuShell>;
}