import { useState } from 'react';
import { AppShell, Container, Title, Text, Group, Grid } from '@mantine/core';
import { IconRecycle } from '@tabler/icons-react';
import { Leaderboard } from './components/Leaderboard';
import { SkillHeatmap } from './components/SkillHeatmap';
import { CandidateCard } from './components/CandidateCard';

function App() {
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  return (
    <AppShell header={{ height: 60 }} padding="md" bg="gray.0">
      <AppShell.Header>
        <Group h="100%" px="md">
          <IconRecycle size={30} color="green" />
          <Title order={3}>Recycling Plant Selection System</Title>
        </Group>
      </AppShell.Header>
      <AppShell.Main>
        <Container size="xl">
          <Text c="dimmed" mb="xl">AI-Driven Candidate Evaluation Dashboard</Text>
          <Grid>
            <Grid.Col span={{ base: 12, md: 7 }}>
              <Leaderboard onSelectCandidate={setSelectedCandidateId} />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 5 }}>
              <SkillHeatmap />
            </Grid.Col>
            <Grid.Col span={12} mt="md">
              <CandidateCard candidateId={selectedCandidateId} />
            </Grid.Col>
          </Grid>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}

export default App;