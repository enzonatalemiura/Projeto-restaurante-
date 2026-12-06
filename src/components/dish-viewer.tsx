import { useEffect, useRef, useState } from 'react';
import { Box, Camera, LoaderCircle, RotateCcw, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Dish } from '@/lib/menu-data';

type ViewerElement = HTMLElement & { canActivateAR: boolean; activateAR: () => Promise<void>; loaded: boolean };
export function DishViewer({ dish }: { dish: Dish }) {
  const element = useRef<ViewerElement | null>(null);
  const [registered, setRegistered] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [arMessage, setArMessage] = useState('');
  const [supported, setSupported] = useState(false);
  const [guide, setGuide] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [starting, setStarting] = useState(false);
  useEffect(() => {
    let active = true;
    import('@google/model-viewer').then(() => { if (active) setRegistered(true); }).catch(() => { if (active) setError('Não foi possível iniciar o visualizador. Tente novamente.'); });
    return () => { active = false; };
  }, [attempt]);
  useEffect(() => {
    const viewer = element.current;
    if (!viewer || !registered) return;
    setLoaded(false); setError(''); setArMessage('');
    const onLoad = () => { setLoaded(true); setSupported(viewer.canActivateAR); };
    const onError = () => setError('Não conseguimos carregar este modelo 3D. Verifique sua conexão e tente novamente.');
    const onAr = (event: Event) => {
      const status = (event as CustomEvent<{ status: string }>).detail.status;
      setStarting(false);
      if (status === 'failed') setArMessage('Não foi possível abrir a câmera. Confira a permissão de câmera nas configurações do navegador ou continue com o modelo 3D.');
      if (status === 'session-started') { setGuide(false); setArMessage(''); }
      if (status === 'not-presenting') setGuide(false);
    };
    viewer.addEventListener('load', onLoad); viewer.addEventListener('error', onError); viewer.addEventListener('ar-status', onAr);
    if (viewer.loaded) onLoad();
    const timer = setTimeout(() => { if (!viewer.loaded) onError(); }, 45000);
    return () => { clearTimeout(timer); viewer.removeEventListener('load', onLoad); viewer.removeEventListener('error', onError); viewer.removeEventListener('ar-status', onAr); };
  }, [registered, attempt]);
  async function startAR() {
    const viewer = element.current;
    if (!viewer || !viewer.canActivateAR) { setArMessage('A realidade aumentada não está disponível neste dispositivo ou navegador. Você pode continuar explorando o modelo em 3D.'); return; }
    setStarting(true); setArMessage('');
    try { await viewer.activateAR(); setGuide(false); }
    catch (cause) { setArMessage(cause instanceof DOMException && cause.name === 'NotAllowedError' ? 'A câmera está bloqueada. Permita o acesso à câmera nas configurações do navegador e tente novamente.' : 'Não foi possível iniciar a realidade aumentada. Tente no Safari do iPhone ou no Chrome de um Android compatível.'); }
    finally { setStarting(false); }
  }
  if (!dish.modelGlb) return <div className="rounded-md border border-border bg-muted px-6 py-8 text-center"><Box className="mx-auto mb-3 size-8 text-muted-foreground" strokeWidth={1.2}/><h3 className="font-medium">Visualização 3D ainda não disponível</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Este prato ainda não tem um modelo 3D. Por enquanto, confira a foto e a descrição.</p></div>;
  return <div className="space-y-4"><div className="viewer-surface" {...(loaded && !error ? { 'data-scene-ready': true } : {})}>
    {registered && <model-viewer key={attempt} ref={node => { element.current = node as ViewerElement | null; }} src={dish.modelGlb} {...(dish.modelUsdz ? { 'ios-src': dish.modelUsdz } : {})} alt={`Modelo 3D de ${dish.name}`} ar ar-modes="webxr scene-viewer quick-look" ar-scale="fixed" scale={dish.modelScale ?? '1 1 1'} camera-controls shadow-intensity="1" exposure="1" touch-action="pan-y" interaction-prompt="none"><span slot="ar-button" /></model-viewer>}
    {!loaded && !error && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted text-muted-foreground" role="status"><LoaderCircle className="size-6 animate-spin"/><span className="text-sm">Carregando modelo 3D…</span></div>}
    {error && <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-muted px-8 text-center" role="alert"><p className="text-sm">{error}</p><Button variant="subtle" onClick={() => { setRegistered(false); setError(''); setAttempt(a => a + 1); }}><RotateCcw/>Tentar novamente</Button></div>}
  </div><p className="text-xs leading-5 text-muted-foreground">{dish.modelSizeLabel}</p>
  {loaded && !error && <><Button className="w-full" size="lg" onClick={() => supported ? setGuide(true) : setArMessage('A realidade aumentada não está disponível neste dispositivo ou navegador. Você pode girar e ampliar o modelo em 3D.') }><Camera/>Ver na minha mesa</Button>{!supported && <p className="text-xs leading-5 text-muted-foreground">AR indisponível neste dispositivo ou navegador. A visualização 3D continua disponível.</p>}</>}
  {guide && <div className="space-y-3 rounded-md border bg-accent p-4"><h3 className="flex items-center gap-2 text-sm font-medium text-primary"><ShieldCheck className="size-4"/>Antes de abrir a câmera</h3><p className="text-sm leading-6">Aponte para uma superfície plana e bem iluminada. O navegador ou o visualizador do celular solicitará acesso à câmera, se necessário. Nenhuma imagem é enviada por este site.</p><div className="flex flex-wrap gap-2"><Button onClick={() => void startAR()} disabled={starting}>{starting ? <LoaderCircle className="animate-spin"/> : <Camera/>}Continuar com a câmera</Button><Button variant="ghost" onClick={() => setGuide(false)}>Cancelar</Button></div></div>}
  {arMessage && <p className="rounded-md border p-4 text-sm leading-6" role="status">{arMessage}</p>}
  </div>;
}