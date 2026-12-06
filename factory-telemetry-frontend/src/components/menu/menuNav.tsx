import {
  Tooltip,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core';
import { Link } from '@tanstack/react-router';
import {
  LuMoon,
  LuSun,
} from 'react-icons/lu';

import styles from './menu.module.css';
import { AiOutlineDashboard } from 'react-icons/ai';
import { FaRegRectangleList } from 'react-icons/fa6';
import { MdFactory } from 'react-icons/md';

interface MenuProps {
  mobile?: boolean;
  onNavigate?: () => void;
}

const items = [
  {
    to: '/',
    label: 'Visão geral',
    icon: AiOutlineDashboard,
  },
  {
    to: '/leituras',
    label: 'Tabela de leituras',
    icon: FaRegRectangleList,
  },
] as const;

export default function Menu({
  mobile = false,
  onNavigate,
}: MenuProps) {
  const { setColorScheme } = useMantineColorScheme();

  const colorScheme = useComputedColorScheme('dark', {
    getInitialValueInEffect: false,
  });

  const isDark = colorScheme === 'dark';

  const themeLabel = isDark
    ? 'Ativar tema claro'
    : 'Ativar tema escuro';

  function toggleTheme() {
    setColorScheme(isDark ? 'light' : 'dark');
  }

  return (
    <div
      className={styles.menu}
      data-mobile={mobile || undefined}
    >
      {!mobile && (
        <Link
          to="/"
          className={styles.logo}
          aria-label="Telemetria Industrial — página inicial"
        >
          <MdFactory size={24} aria-hidden="true" />
        </Link>
      )}

      <div className={styles.links}>
        {items.map(({ to, label, icon: Icon }) => (
          <Tooltip
            key={to}
            label={label}
            position="right"
            disabled={mobile}
            withArrow
          >
            <Link
              to={to}
              className={styles.link}
              activeOptions={{ exact: true }}
              activeProps={{ className: styles.active }}
              onClick={onNavigate}
              aria-label={label}
            >
              <Icon size={30} aria-hidden="true" />

              <span className={styles.label}>
                {label}
              </span>
            </Link>
          </Tooltip>
        ))}
      </div>

      <div className={styles.bottom}>
        <Tooltip
          label={themeLabel}
          position="right"
          disabled={mobile}
          withArrow
        >
          <UnstyledButton
            type="button"
            className={styles.link}
            onClick={toggleTheme}
            aria-label={themeLabel}
          >
            {isDark ? (
              <LuSun size={22} aria-hidden="true" />
            ) : (
              <LuMoon size={22} aria-hidden="true" />
            )}

            <span className={styles.label}>
              {themeLabel}
            </span>
          </UnstyledButton>
        </Tooltip>
      </div>
    </div>
  );
}