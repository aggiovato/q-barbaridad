import { Link, useLocation, useSearchParams } from 'react-router';
import { Awning, Logo, cn } from '@qb/ui/components';
import { OrderButton } from '../../features/order';
import { SearchForm } from './SearchForm';

/**
 * Store header: logo, search, offers and the order button, then the logo's awning as the
 * storefront edge. From 1280 px it sits on the same three columns as the page below (categories ·
 * content · order), so the search lines up with the products and the order button with «Tu
 * pedido». On phones the search drops to its own row.
 */
export function SiteHeader() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const inCatalog = pathname.startsWith('/catalogo');
  const offersActive = inCatalog && params.get('ofertas') === '1';
  const links = [
    { to: '/catalogo?ofertas=1', label: 'Ofertas', active: offersActive },
    { to: '/catalogo', label: 'Catálogo', active: inCatalog && !offersActive },
  ];
  return (
    <header className="relative z-20 bg-surface">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:flex-nowrap xl:grid xl:grid-cols-[15rem_minmax(0,1fr)_20rem] xl:px-8 2xl:grid-cols-[17.5rem_minmax(0,1fr)_23rem]">
        <Link
          to="/"
          aria-label="Q’Barbaridad, inicio"
          className="shrink-0 justify-self-start text-[1.375rem]"
        >
          <span className="sm:hidden">
            <Logo detailed={false} />
          </span>
          <span className="hidden sm:block">
            <Logo />
          </span>
        </Link>
        <div className="order-last flex w-full min-w-0 items-center gap-6 lg:order-none lg:flex-1">
          <SearchForm />
          <nav
            aria-label="Principal"
            className="hidden shrink-0 items-center gap-5 font-semibold lg:flex"
          >
            {links.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                aria-current={link.active ? 'page' : undefined}
                className={cn(
                  'text-ink-strong underline-offset-8 hover:text-accent-text',
                  link.active && 'text-accent-text underline decoration-2',
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="ml-auto flex items-center lg:ml-0 xl:justify-self-stretch">
          <OrderButton className="xl:w-full" />
        </div>
      </div>
      {/* A shallower awning on phones, where the header already takes a lot of the screen. */}
      <Awning className="absolute top-full sm:hidden" stripe={32} />
      <Awning className="absolute top-full hidden sm:block" stripe={48} />
    </header>
  );
}
