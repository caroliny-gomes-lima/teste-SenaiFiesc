import {
  Alert,
  Badge,
  Container,
  Group,
  Paper,
  Stack,
  Text,
  Title,
} from '@mantine/core';

import { useQuery } from '@tanstack/react-query';
import { getHealth } from './services/health';



export default function App() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => getHealth(signal),
    refetchInterval: 3000,
  });

  const statusLabel = health.isPending
    ? 'Verificando'
    : health.isError
      ? 'Indisponível'
      : 'Disponível';

  const statusColor = health.isPending
    ? 'gray'
    : health.isError
      ? 'red'
      : 'teal';

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={1}>
            Dashboard de telemetria
          </Title>

          <Text c="dimmed">
            Monitoramento do chão de fábrica
          </Text>
        </div>

        <Paper withBorder radius="md" p="lg">
          <Stack gap="md">
            <Group justify="space-between">
              <Text fw={600}>
                Conexão com os serviços
              </Text>

              <Badge color={statusColor}>
                {statusLabel}
              </Badge>
            </Group>

            {health.isError && (
              <Alert
                color="red"
                title="Serviço indisponível"
              >
                {health.error.message}
              </Alert>
            )}

            {health.isSuccess && (
              <Text>
                Conexão estabelecida com sucesso.
              </Text>
            )}

            <Text size="sm" c="dimmed">
              Atualização automática a cada 3 segundos.
            </Text>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}