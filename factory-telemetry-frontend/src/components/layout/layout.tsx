import { useEffect } from 'react';
import { Alert, AppShell, Drawer } from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import { Outlet } from '@tanstack/react-router';

import { getHealth } from '../../services/health';
import Header from '../header/header';
import Menu from '../menu/menuNav';

import styles from './layout.module.css';

export default function Layout() {
  const isDesktop = useMediaQuery('(min-width: 48em)');

  const [
    mobileMenuOpened,
    { toggle: toggleMobileMenu, close: closeMobileMenu },
  ] = useDisclosure(false);

  const health = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => getHealth(signal),
    refetchInterval: 3000,
  });

  const connectionState = health.isPending
    ? 'checking'
    : health.isError
      ? 'offline'
      : 'online';

  useEffect(() => {
    if (isDesktop) {
      closeMobileMenu();
    }
  }, [isDesktop, closeMobileMenu]);

  return (
    <>
      <a
        href="#conteudo-principal"
        className={styles.skipLink}
      >
        Pular para o conteúdo
      </a>

      <AppShell
        layout="alt"
        header={{
          height: { base: 68, sm: 80 },
        }}
        navbar={{
          width: 76,
          breakpoint: 'sm',
          collapsed: { mobile: true },
        }}
        padding={{ base: 'md', sm: 'xl' }}
      >
        <AppShell.Header className={styles.header}>
          <Header
            menuOpened={mobileMenuOpened}
            onMenuToggle={toggleMobileMenu}
            connectionState={connectionState}
          />
        </AppShell.Header>

        <AppShell.Navbar
          className={styles.navbar}
          role="navigation"
          aria-label="Menu principal"
        >
          {isDesktop && <Menu />}
        </AppShell.Navbar>

        <AppShell.Main
          id="conteudo-principal"
          className={styles.main}
        >
          <div className={styles.content}>
            {health.isError && (
              <Alert
                color="red"
                title="Serviço indisponível"
                mb="lg"
                role="alert"
              >
                {health.error.message}
              </Alert>
            )}

            <Outlet />
          </div>

          <footer className={styles.footer}>
            <span>Atualização a cada 3 segundos</span>
          </footer>
        </AppShell.Main>
      </AppShell>

      <Drawer
        opened={mobileMenuOpened && !isDesktop}
        onClose={closeMobileMenu}
        title="Navegação"
        position="left"
        size={280}
        closeButtonProps={{
          'aria-label': 'Fechar menu',
        }}
        classNames={{
          content: styles.drawerContent,
          header: styles.drawerHeader,
          body: styles.drawerBody,
        }}
      >
        <nav
          id="mobile-navigation"
          className={styles.mobileNavigation}
          aria-label="Menu principal no celular"
        >
          <Menu
            mobile
            onNavigate={closeMobileMenu}
          />
        </nav>
      </Drawer>
    </>
  );
}