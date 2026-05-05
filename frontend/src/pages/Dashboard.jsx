import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Box, Grid, Text, HStack, VStack, Flex, Badge, Select,
  Skeleton, SkeletonText, Button, Divider
} from '@chakra-ui/react'
import { CheckCircle, Clock, AlertTriangle, ListTodo, ArrowRight, FolderOpen, Users, Activity } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'

const STAT_CONFIG = [
  { key: 'total',     label: 'Total Tasks',  icon: ListTodo,      iconColor: '#374151' },
  { key: 'completed', label: 'Completed',    icon: CheckCircle,   iconColor: '#16a34a' },
  { key: 'pending',   label: 'Pending',      icon: Clock,         iconColor: '#9ca3af' },
  { key: 'overdue',   label: 'Overdue',      icon: AlertTriangle, iconColor: '#ef4444' },
]

const HEALTH_BADGE = {
  'Overdue':  { bg: 'red.50',    color: 'red.600'   },
  'At Risk':  { bg: 'orange.50', color: 'orange.600' },
  'On Track': { bg: 'green.50',  color: 'green.700' },
}

const PRIORITY_BADGE = {
  'High':   { bg: 'red.50',    color: 'red.600'   },
  'Medium': { bg: 'gray.100',  color: 'gray.600'  },
  'Low':    { bg: 'blue.50',   color: 'blue.600'  },
}

const STATUS_BADGE = {
  'Completed':   { bg: 'green.50',  color: 'green.700'  },
  'In Progress': { bg: 'blue.50',   color: 'blue.700'   },
  'Pending':     { bg: 'gray.100',  color: 'gray.600'   },
}

function StatCard({ label, value, icon: Icon, iconColor, loading }) {
  return (
    <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="xl" p={5} shadow="md">
      {loading ? <Skeleton h={8} w={12} mb={2} /> : (
        <Flex justify="space-between" align="flex-start">
          <Box>
            <Text fontSize="2xl" fontWeight="700" color="gray.900" lineHeight={1}>{value}</Text>
            <Text fontSize="xs" color="gray.400" mt={1.5} fontWeight="500">{label}</Text>
          </Box>
          <Flex w={9} h={9} bg="gray.50" borderRadius="lg" align="center" justify="center">
            <Icon size={16} color={iconColor} strokeWidth={1.8} />
          </Flex>
        </Flex>
      )}
    </Box>
  )
}

function TaskRow({ task, onStatusChange, canEdit }) {
  const overdue = task.isOverdue
  const health = HEALTH_BADGE[task.health] || HEALTH_BADGE['On Track']
  const priority = PRIORITY_BADGE[task.priority] || PRIORITY_BADGE['Medium']
  const status = STATUS_BADGE[task.status] || STATUS_BADGE['Pending']
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'

  return (
    <Box
      px={4} py={3.5}
      borderBottom="1px solid" borderColor="gray.100"
      _hover={{ bg: '#f9fafb' }}
      transition="background 0.1s"
      bg={overdue ? 'red.50' : 'white'}
    >
      <Flex align="center" gap={3} wrap={{ base: 'wrap', md: 'nowrap' }}>
        <Box flex={1} minW={0}>
          <HStack spacing={2} mb={0.5}>
            <Text fontSize="sm" fontWeight="500" color="gray.800" noOfLines={1}>{task.title}</Text>
            <Badge fontSize="9px" bg={health.bg} color={health.color} borderRadius="sm" px={1.5} flexShrink={0}>
              {task.health}
            </Badge>
          </HStack>
          <HStack spacing={3} mt={0.5}>
            <Text fontSize="xs" color="gray.400">{task.projectName}</Text>
            <Text fontSize="xs" color="gray.300">·</Text>
            <Text fontSize="xs" color="gray.400">{task.assignedToName || 'Unassigned'}</Text>
            <Text fontSize="xs" color="gray.300">·</Text>
            <Text fontSize="xs" color={overdue ? 'red.500' : 'gray.400'}>{fmtDate(task.dueDate)}</Text>
          </HStack>
        </Box>
        <HStack spacing={2} flexShrink={0}>
          <Badge fontSize="10px" bg={priority.bg} color={priority.color} borderRadius="md" px={2} py={0.5} fontWeight="500">
            {task.priority}
          </Badge>
          <Badge fontSize="10px" bg={status.bg} color={status.color} borderRadius="md" px={2} py={0.5} fontWeight="500">
            {task.status}
          </Badge>
          {canEdit && (
            <Select size="xs" value={task.status} onChange={e => onStatusChange(task.id, e.target.value)}
              w="120px" borderColor="gray.200" borderRadius="md" fontSize="xs">
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </Select>
          )}
        </HStack>
      </Flex>
    </Box>
  )
}

const FILTERS = ['All', 'Pending', 'Completed', 'Overdue', 'At Risk']

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, overdue: 0, dueSoon: 0 })
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [, setTick] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 60000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    try {
      const [s, t, p, a] = await Promise.all([
        api.get('/tasks/dashboard/stats'),
        api.get('/tasks'),
        api.get('/projects'),
        api.get('/activities'),
      ])
      setStats(s.data); setTasks(t.data); setProjects(p.data); setActivities(a.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/tasks/${id}`, { status })
      const [t, s, a] = await Promise.all([api.get('/tasks'), api.get('/tasks/dashboard/stats'), api.get('/activities')])
      setTasks(t.data); setStats(s.data); setActivities(a.data)
    }
    catch (err) { alert(err.response?.data?.detail || 'Failed') }
  }

  const filtered = tasks.filter(t => {
    if (filter === 'Completed') return t.status === 'Completed'
    if (filter === 'Pending') return t.status !== 'Completed'
    if (filter === 'Overdue') return t.isOverdue
    if (filter === 'At Risk') return t.health === 'At Risk'
    return true
  })

  const fmtTime = d => {
    const diff = Math.floor((Date.now() - new Date(d)) / 60000)
    if (diff < 1) return 'just now'
    if (diff < 60) return `${diff}m ago`
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`
    return `${Math.floor(diff / 1440)}d ago`
  }

  return (
    <Layout>
      <Flex justify="space-between" align="flex-start" mb={7}>
        <Box>
          <Text fontSize="xl" fontWeight="700" color="gray.900">Dashboard</Text>
          <Text fontSize="sm" color="gray.400" mt={0.5}>Welcome back, {user?.name}</Text>
        </Box>
      </Flex>

      {/* Insights bar */}
      {(stats.overdue > 0 || stats.dueSoon > 0) && (
        <HStack spacing={3} mb={5} flexWrap="wrap">
          {stats.overdue > 0 && (
            <HStack spacing={1.5} bg="red.50" border="1px solid" borderColor="red.100" px={3} py={1.5} borderRadius="lg">
              <AlertTriangle size={12} color="#dc2626" />
              <Text fontSize="xs" color="red.600" fontWeight="500">{stats.overdue} task{stats.overdue > 1 ? 's' : ''} overdue</Text>
            </HStack>
          )}
          {stats.dueSoon > 0 && (
            <HStack spacing={1.5} bg="orange.50" border="1px solid" borderColor="orange.100" px={3} py={1.5} borderRadius="lg">
              <Clock size={12} color="#ea580c" />
              <Text fontSize="xs" color="orange.600" fontWeight="500">{stats.dueSoon} task{stats.dueSoon > 1 ? 's' : ''} due soon</Text>
            </HStack>
          )}
        </HStack>
      )}

      {/* Stats */}
      <Grid templateColumns={{ base: 'repeat(2,1fr)', lg: 'repeat(4,1fr)' }} gap={4} mb={7}>
        {STAT_CONFIG.map(({ key, label, icon, iconColor }) => (
          <StatCard key={key} label={label} value={stats[key]} icon={icon} iconColor={iconColor} loading={loading} />
        ))}
      </Grid>

      <Grid templateColumns={{ base: '1fr', lg: '1fr 300px' }} gap={6}>
        <Box>
          {/* Projects */}
          {projects.length > 0 && (
            <Box mb={6}>
              <Flex justify="space-between" align="center" mb={3}>
                <Text fontSize="sm" fontWeight="600" color="gray.700">Projects</Text>
                <Link to="/projects">
                  <HStack spacing={1} color="gray.400" _hover={{ color: 'gray.700' }} transition="color 0.15s">
                    <Text fontSize="xs">View all</Text>
                    <ArrowRight size={12} />
                  </HStack>
                </Link>
              </Flex>
              <Grid templateColumns={{ base: '1fr', sm: 'repeat(2,1fr)' }} gap={3}>
                {projects.slice(0, 4).map(p => (
                  <Link key={p.id} to={`/projects/${p.id}`} style={{ textDecoration: 'none' }}>
                    <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="xl" p={4}
                      _hover={{ borderColor: 'gray.400', shadow: 'md' }} transition="all 0.15s" shadow="sm">
                      <HStack justify="space-between" mb={2}>
                        <Flex w={7} h={7} bg="gray.100" borderRadius="md" align="center" justify="center">
                          <FolderOpen size={13} color="#6b7280" />
                        </Flex>
                        <HStack spacing={1} color="gray.400">
                          <Users size={11} />
                          <Text fontSize="10px">{p.members.length}</Text>
                        </HStack>
                      </HStack>
                      <Text fontSize="sm" fontWeight="600" color="gray.800" noOfLines={1}>{p.name}</Text>
                      <Text fontSize="xs" color="gray.400" mt={0.5} noOfLines={1}>{p.description || 'No description'}</Text>
                    </Box>
                  </Link>
                ))}
              </Grid>
            </Box>
          )}

          {/* Tasks */}
          <Box>
            <Flex justify="space-between" align="center" mb={3}>
              <Text fontSize="sm" fontWeight="600" color="gray.700">Tasks</Text>
              <HStack spacing={1} flexWrap="wrap">
                {FILTERS.map(f => (
                  <Button key={f} size="xs"
                    bg={filter === f ? 'gray.900' : 'transparent'}
                    color={filter === f ? 'white' : 'gray.500'}
                    _hover={{ bg: filter === f ? 'gray.800' : 'gray.100' }}
                    onClick={() => setFilter(f)} fontWeight="500" borderRadius="md">
                    {f}
                  </Button>
                ))}
              </HStack>
            </Flex>
            <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="xl" overflow="hidden" shadow="md">
              {loading ? (
                <VStack spacing={0} align="stretch">
                  {[1, 2, 3].map(i => <Box key={i} px={4} py={4} borderBottom="1px solid" borderColor="gray.50"><SkeletonText noOfLines={2} spacing={2} /></Box>)}
                </VStack>
              ) : filtered.length === 0 ? (
                <Flex align="center" justify="center" py={16} direction="column" gap={2}>
                  <ListTodo size={24} color="#d1d5db" />
                  <Text fontSize="sm" color="gray.400">No tasks found</Text>
                  {user?.role === 'Admin' && (
                    <Link to="/projects">
                      <Button size="xs" mt={1} bg="gray.900" color="white" _hover={{ bg: 'gray.700' }}>
                        Go to Projects
                      </Button>
                    </Link>
                  )}
                </Flex>
              ) : (
                filtered.map(task => (
                  <TaskRow key={task.id} task={task}
                    canEdit={user?.role === 'Admin' || task.assignedTo === user?.id}
                    onStatusChange={handleStatusChange} />
                ))
              )}
            </Box>
          </Box>
        </Box>

        {/* Activity Timeline */}
        <Box>
          <Flex align="center" gap={2} mb={3}>
            <Activity size={14} color="#6b7280" />
            <Text fontSize="sm" fontWeight="600" color="gray.700">Recent Activity</Text>
          </Flex>
          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="xl" overflow="hidden" shadow="md">
            {loading ? (
              <Box p={4}><SkeletonText noOfLines={5} spacing={4} /></Box>
            ) : activities.length === 0 ? (
              <Flex align="center" justify="center" py={10} direction="column" gap={1}>
                <Activity size={20} color="#d1d5db" />
                <Text fontSize="xs" color="gray.400">No activity yet</Text>
              </Flex>
            ) : (
              <VStack spacing={0} align="stretch" divider={<Divider borderColor="gray.100" />}>
                {activities.map((a, i) => (
                  <Box key={a.id} px={4} py={3}>
                    <Text fontSize="xs" color="gray.700" lineHeight="1.5">{a.message}</Text>
                    <HStack spacing={1} mt={1}>
                      <Text fontSize="10px" color="gray.400">{a.userName}</Text>
                      <Text fontSize="10px" color="gray.300">·</Text>
                      <Text fontSize="10px" color="gray.400">{fmtTime(a.createdAt)}</Text>
                    </HStack>
                  </Box>
                ))}
              </VStack>
            )}
          </Box>
        </Box>
      </Grid>
    </Layout>
  )
}
