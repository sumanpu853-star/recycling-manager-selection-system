import { useState, useEffect } from 'react';
import { Card, Title, Loader, Center, Text } from '@mantine/core';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import axios from 'axios';

export function SkillHeatmap() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch the aggregated skills data from our Express API
    axios.get('http://localhost:3000/api/skills-heatmap')
      .then((response) => {
        // We slice to the top 8 skills so the UI stays clean and readable
        setSkills(response.data.slice(0, 8));
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching heatmap data:", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <Center p="xl" h={300}><Loader color="green" /></Center>;
  }

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
      <Title order={4} mb="sm">Overall Skill Frequencies</Title>
      <Text c="dimmed" size="sm" mb="lg">Most prominent qualifications in the talent pool</Text>
      
      <div style={{ width: '100%', height: 280 }}>
        <ResponsiveContainer>
          <BarChart 
            data={skills} 
            layout="vertical" 
            margin={{ top: 0, right: 20, left: 40, bottom: 0 }}
          >
            <XAxis type="number" hide />
            <YAxis 
              dataKey="name" 
              type="category" 
              width={140} 
              tick={{ fontSize: 12, fill: '#495057' }} 
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              cursor={{ fill: '#f1f3f5' }} 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
              {skills.map((entry, index) => (
                // Color the top 3 skills a darker green to highlight the "heat"
                <Cell key={`cell-${index}`} fill={index < 3 ? '#2f9e44' : '#8ce99a'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}