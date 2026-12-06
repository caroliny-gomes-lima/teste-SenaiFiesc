import { Stack, Text, Title } from '@mantine/core';

export default function DashboardPage() {
  return (
    <Stack gap="xs">
      <Text
        size="xs"
        fw={700}
        c="dimmed"
        tt="uppercase"
      >
        Monitoramento industrial
      </Text>

      <Title order={1}>
        Visão geral da operação
      </Title>

      <Text c="dimmed">
        Acompanhe as leituras e as condições dos sensores.
      </Text>
    </Stack>
  );
}