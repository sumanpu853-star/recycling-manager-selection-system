import { useState, useEffect } from 'react';
import { Card, Title, Text, Badge, Group, Loader, Center, Divider, Stack } from '@mantine/core';
import axios from 'axios';

export function CandidateCard({ candidateId }) {
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Don't fetch if no candidate is selected yet
    if (!candidateId) return;
    
    setLoading(true);
    axios.get(`http://localhost:3000/api/candidates/${candidateId}`)
      .then((res) => { 
        setCandidate(res.data); 
        setLoading(false); 
      })
      .catch((err) => { 
        console.error(err); 
        setLoading(false); 
      });
  }, [candidateId]);

  // Initial State: Waiting for user to click a row
  if (!candidateId) {
    return (
      <Card shadow="sm" padding="lg" radius="md" withBorder h="100%" bg="gray.0">
        <Center h={200}>
          <Text c="dimmed">Select a candidate from the leaderboard to view AI evaluations.</Text>
        </Center>
      </Card>
    );
  }

  // Loading State
  if (loading || !candidate) {
    return (
      <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
        <Center h={200}><Loader color="green" /></Center>
      </Card>
    );
  }

  // Safely parse the JSON skills array
  const skills = typeof candidate.skills === 'string' ? JSON.parse(candidate.skills) : candidate.skills;

  return (
    <Card shadow="sm" padding="xl" radius="md" withBorder>
      <Group justify="space-between" mb="xs">
        <div>
          <Title order={3}>{candidate.full_name}</Title>
          <Text c="dimmed" size="sm">{candidate.current_role} • {candidate.years_experience} Years Exp.</Text>
        </div>
        <Badge color="green" size="lg" variant="light">
          {candidate.evaluations.length} AI Evaluations
        </Badge>
      </Group>

      <Group gap="xs" mb="lg">
        {skills && skills.map(skill => (
          <Badge key={skill} color="blue" variant="outline" size="sm">{skill}</Badge>
        ))}
      </Group>

      <Divider my="sm" label="AI Assessment Rationales" labelPosition="center" />

      <Stack gap="md" mt="md">
        {candidate.evaluations.map((evalItem, index) => (
          <div key={index} style={{ padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
            <Group justify="space-between" mb="xs">
              <Text fw={600} size="sm">{evalItem.criteria_name}</Text>
              <Badge color={evalItem.score >= 80 ? 'green' : evalItem.score >= 60 ? 'yellow' : 'red'}>
                Score: {evalItem.score}/100
              </Badge>
            </Group>
            <Text size="sm" c="dark.4" lh={1.5}>
              "{evalItem.ai_rationale}"
            </Text>
          </div>
        ))}
      </Stack>
    </Card>
  );
}