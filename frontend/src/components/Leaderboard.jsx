import { useState, useEffect } from 'react';
import { Table, Card, Title, Loader, Text, Badge, Center } from '@mantine/core';
import axios from 'axios';

export function Leaderboard({ onSelectCandidate }) {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch the top 10 candidates from our Express API
    axios.get('http://localhost:3000/api/leaderboard')
      .then((res) => { 
        setCandidates(res.data); 
        setLoading(false); 
      })
      .catch((err) => { 
        console.error(err); 
        setLoading(false); 
      });
  }, []);

  if (loading) return <Center p="xl"><Loader color="green" /></Center>;

  // Map our database rows into Mantine Table rows
  const rows = candidates.map((candidate, index) => (
    <Table.Tr 
      key={candidate.id} 
      onClick={() => onSelectCandidate(candidate.id)} 
      style={{ cursor: 'pointer' }}
    >
      <Table.Td>
        {/* Highlight the top 3 candidates with a green badge */}
        <Badge color={index < 3 ? 'green' : 'gray'} variant="light">
          #{index + 1}
        </Badge>
      </Table.Td>
      <Table.Td fw={500}>{candidate.full_name}</Table.Td>
      <Table.Td>{candidate.years_experience} yrs</Table.Td>
      <Table.Td>
        <Text fw={700} c={candidate.average_score >= 80 ? 'green' : 'dark'}>
          {Number(candidate.average_score).toFixed(1)}
        </Text>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Title order={4} mb="md">Top 10 Candidates (AI Ranked)</Title>
      
      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Rank</Table.Th>
            <Table.Th>Name</Table.Th>
            <Table.Th>Experience</Table.Th>
            <Table.Th>Avg AI Score</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.length > 0 ? rows : (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text ta="center" c="dimmed">No candidates found. Did you run the AI evaluation script?</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Card>
  );
}