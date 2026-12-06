import { Stack, Text, Title } from '@mantine/core';

export default function HistoricTablePage() {
  return (
    <Stack gap="xs">
      <Text
        size="xs"
        fw={700}
        c="dimmed"
        tt="uppercase"
      >
        Dados dos sensores
      </Text>

      <Title order={1}>
        Histórico de leituras
      </Title>

      <Text c="dimmed">
        Consulte as leituras registradas durante a operação.
      </Text>
    </Stack>
  );
}