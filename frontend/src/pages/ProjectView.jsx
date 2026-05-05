import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box, Flex, Text, Grid, HStack, VStack, Button, Input, Textarea, Select,
  Badge, Divider, Wrap, WrapItem, Tag, TagLabel, Alert, AlertIcon,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter,
  ModalCloseButton, useDisclosure, FormControl, FormLabel, Skeleton, SkeletonText
} from '@chakra-ui/react'
import { Plus, Users, CheckCircle, Clock, AlertTriangle, Calendar, User } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'

const STATUS_CONFIG = {
  'Pending':     { bg: 'gray.100',  color: 'gray.600',  icon: Clock         },
  'In Progress': { bg: 'blue.50',   color: 'blue.600',  icon: Clock         },
  'Completed':   { bg: 'green.50',  color: 'green.700', icon: CheckCircle   },
}

const HEALTH_BADGE = {
  'Overdue':  { bg: 'red.50',    color: 'red.600'    },
  'At Risk':  { bg: 'orange.50', color: 'orange.600' },
  'On Track': { bg: 'green.50',  color: 'green.700'  },
}

const PRIORITY_BADGE = {
  'High':   { bg: 'red.50',   color: 'red.600'  },
  'Medium': { bg: 'gray.100', color: 'gray.600' },
  'Low':    { bg: 'blue.50',  color: 'blue.600' },
}

function TaskItem({ task, onStatusChange, canEdit }) {
  const overdue = task.isOverdue
  const cfg = STATUS_CONFIG[task.status] || STATUS_CONFIG['Pending']
  const health = HEALTH_BADGE[task.health] || HEALTH_BADGE['On Track']
  const priority = PRIORITY_BADGE[task.priority] || PRIORITY_BADGE['Medium']
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'

  return (
    <Box bg="white" border="1px solid" borderColor={overdue ? 'red.300' : 'gray.200'} borderRadius="lg" p={3.5} _hover={{ shadow: 'sm' }} transition="all 0.15s">
      <Flex justify="space-between" align="flex-start" gap={2}>
        <Box flex={1} minW={0}>
          <HStack spacing={2} mb={0.5}>
            <Text fontSize="sm" fontWeight="500" color="gray.800" noOfLines={1}>{task.title}</Text>
            {overdue && <Badge fontSize="9px" bg="red.100" color="red.600" borderRadius="sm" px={1.5} flexShrink={0}>OVERDUE</Badge>}
          </HStack>
          {task.description && <Text fontSize="xs" color="gray.400" noOfLines={1} mb={1.5}>{task.description}</Text>}
          <HStack spacing={2}>
            <HStack spacing={1} color="gray.400">
              <User size={10} />
              <Text fontSize="10px">{task.assignedToName || 'Unassigned'}</Text>
            </HStack>
            <Text fontSize="10px" color="gray.300">·</Text>
            <HStack spacing={1} color={overdue ? 'red.400' : 'gray.400'}>
              <Calendar size={10} />
              <Text fontSize="10px">{fmtDate(task.dueDate)}</Text>
            </HStack>
          </HStack>
        </Box>
          <HStack spacing={1.5}>
            <Badge fontSize="9px" bg={health.bg} color={health.color} borderRadius="sm" px={1.5} flexShrink={0}>{task.health}</Badge>
            <Badge fontSize="9px" bg={priority.bg} color={priority.color} borderRadius="sm" px={1.5} flexShrink={0}>{task.priority}</Badge>
            <Badge fontSize="10px" bg={cfg.bg} color={cfg.color} borderRadius="md" px={2} py={0.5} fontWeight="500" flexShrink={0}>{task.status}</Badge>
          </HStack>
      </Flex>
      {canEdit && (
        <Box mt={2.5} pt={2.5} borderTop="1px solid" borderColor="gray.50">
          <Select size="xs" value={task.status} onChange={e => onStatusChange(task.id, e.target.value)}
            borderColor="gray.200" borderRadius="md" fontSize="xs" w="130px">
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </Select>
        </Box>
      )}
    </Box>
  )
}

export default function ProjectView() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const taskModal = useDisclosure()
  const memberModal = useDisclosure()

  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', status: 'Pending', dueDate: '', priority: 'Medium' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchData = async () => {
    try {
      const [pRes, tRes] = await Promise.all([api.get(`/projects/${id}`), api.get('/tasks')])
      setProject(pRes.data)
      setTasks(tRes.data.filter(t => t.projectId === id))
      if (user?.role === 'Admin') {
        const uRes = await api.get('/users')
        setAllUsers(uRes.data)
      }
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 404) navigate('/projects')
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [id])

  const handleCreateTask = async () => {
    setError(''); setSubmitting(true)
    try {
      await api.post('/tasks', {
        ...taskForm,
        projectId: id,
        assignedTo: taskForm.assignedTo || null,
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).toISOString() : null,
      })
      setTaskForm({ title: '', description: '', assignedTo: '', status: 'Pending', dueDate: '' })
      taskModal.onClose(); fetchData()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create task')
    } finally { setSubmitting(false) }
  }

  const handleStatusChange = async (taskId, status) => {
    try { await api.put(`/tasks/${taskId}`, { status }); fetchData() }
    catch (err) { alert(err.response?.data?.detail || 'Failed') }
  }

  const toggleMember = async (uid) => {
    const current = project.members.map(m => m.id)
    const updated = current.includes(uid) ? current.filter(m => m !== uid) : [...current, uid]
    try { await api.put(`/projects/${id}/members`, { members: updated }); fetchData() }
    catch (err) { alert(err.response?.data?.detail || 'Failed') }
  }

  if (loading) return (
    <Layout>
      <Box bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl" p={6} mb={6}>
        <SkeletonText noOfLines={3} spacing={3} />
      </Box>
    </Layout>
  )

  if (!project) return null

  const grouped = {
    'Pending': tasks.filter(t => t.status === 'Pending'),
    'In Progress': tasks.filter(t => t.status === 'In Progress'),
    'Completed': tasks.filter(t => t.status === 'Completed'),
  }

  const colConfig = {
    'Pending':     { headerColor: 'gray.600',  dotColor: 'gray.300'  },
    'In Progress': { headerColor: 'blue.600',  dotColor: 'blue.400'  },
    'Completed':   { headerColor: 'green.700', dotColor: 'green.400' },
  }

  return (
    <Layout>
      {/* Header */}
      <Box bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl" p={5} mb={6} shadow="sm">
        <Flex justify="space-between" align="flex-start" wrap="wrap" gap={4}>
          <Box>
            <Text fontSize="lg" fontWeight="700" color="gray.900">{project.name}</Text>
            <Text fontSize="sm" color="gray.400" mt={0.5}>{project.description || 'No description'}</Text>
            <Text fontSize="xs" color="gray.300" mt={1}>Created by {project.createdByName}</Text>
          </Box>
          {user?.role === 'Admin' && (
            <HStack spacing={2}>
              <Button size="sm" variant="outline" leftIcon={<Users size={13} />} onClick={memberModal.onOpen}
                borderColor="gray.200" color="gray.600" _hover={{ bg: 'gray.50' }} fontWeight="500">
                Members
              </Button>
              <Button size="sm" leftIcon={<Plus size={13} />} onClick={taskModal.onOpen}
                bg="gray.900" color="white" _hover={{ bg: 'gray.700' }} fontWeight="500">
                Add Task
              </Button>
            </HStack>
          )}
        </Flex>

        {project.members.length > 0 && (
          <Box mt={4} pt={4} borderTop="1px solid" borderColor="gray.50">
            <Text fontSize="xs" fontWeight="600" color="gray.400" mb={2} textTransform="uppercase" letterSpacing="wider">Team</Text>
            <Wrap spacing={1.5}>
              {project.members.map(m => (
                <WrapItem key={m.id}>
                  <Tag size="sm" bg="gray.50" border="1px solid" borderColor="gray.100" borderRadius="md">
                    <TagLabel fontSize="xs" color="gray.600">{m.name}</TagLabel>
                  </Tag>
                </WrapItem>
              ))}
            </Wrap>
          </Box>
        )}
      </Box>

      {/* Kanban */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(3,1fr)' }} gap={4}>
        {Object.entries(grouped).map(([status, statusTasks]) => {
          const cfg = colConfig[status]
          return (
            <Box key={status} bg="#f7f8fa" border="1px solid" borderColor="gray.100" borderRadius="xl" p={4}>
              <HStack justify="space-between" mb={3}>
                <HStack spacing={2}>
                  <Box w={2} h={2} borderRadius="full" bg={cfg.dotColor} />
                  <Text fontSize="xs" fontWeight="600" color={cfg.headerColor} textTransform="uppercase" letterSpacing="wider">{status}</Text>
                </HStack>
                <Badge fontSize="10px" bg="white" color="gray.500" border="1px solid" borderColor="gray.200" borderRadius="md" px={1.5}>{statusTasks.length}</Badge>
              </HStack>
              <VStack spacing={2} align="stretch">
                {statusTasks.length === 0 ? (
                  <Flex align="center" justify="center" py={8} direction="column" gap={1.5}>
                    <Box w={6} h={6} border="1.5px dashed" borderColor="gray.200" borderRadius="md" />
                    <Text fontSize="xs" color="gray.300">No tasks</Text>
                  </Flex>
                ) : (
                  statusTasks.map(task => (
                    <TaskItem key={task.id} task={task}
                      canEdit={user?.role === 'Admin' || task.assignedTo === user?.id}
                      onStatusChange={handleStatusChange} />
                  ))
                )}
              </VStack>
            </Box>
          )
        })}
      </Grid>

      {/* Add Task Modal */}
      <Modal isOpen={taskModal.isOpen} onClose={taskModal.onClose} size="md">
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(4px)" />
        <ModalContent borderRadius="xl">
          <ModalHeader fontSize="md" fontWeight="600" pb={2}>New Task</ModalHeader>
          <ModalCloseButton />
          <Divider />
          <ModalBody py={5}>
            {error && <Alert status="error" borderRadius="lg" mb={4} fontSize="sm"><AlertIcon />{error}</Alert>}
            <VStack spacing={4} align="stretch">
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Title</FormLabel>
                <Input size="sm" borderRadius="lg" placeholder="Task title" bg="white" borderColor="gray.200"
                  value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Description</FormLabel>
                <Textarea size="sm" borderRadius="lg" placeholder="Optional description" bg="white" borderColor="gray.200"
                  rows={2} resize="none" value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
              </FormControl>
              <Grid templateColumns="1fr 1fr" gap={3}>
                <FormControl>
                  <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Assign To</FormLabel>
                  <Select size="sm" borderRadius="lg" bg="white" borderColor="gray.200"
                    value={taskForm.assignedTo} onChange={e => setTaskForm({ ...taskForm, assignedTo: e.target.value })}>
                    <option value="">Unassigned</option>
                    {project.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </Select>
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Due Date</FormLabel>
                  <Input size="sm" borderRadius="lg" type="date" bg="white" borderColor="gray.200"
                    value={taskForm.dueDate} onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
                </FormControl>
              </Grid>
              <FormControl>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Priority</FormLabel>
                <Select size="sm" borderRadius="lg" bg="white" borderColor="gray.200"
                  value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </Select>
              </FormControl>
            </VStack>
          </ModalBody>
          <Divider />
          <ModalFooter gap={2}>
            <Button size="sm" variant="ghost" onClick={taskModal.onClose}>Cancel</Button>
            <Button size="sm" bg="gray.900" color="white" _hover={{ bg: 'gray.700' }}
              isLoading={submitting} onClick={handleCreateTask} isDisabled={!taskForm.title}>
              Create Task
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Manage Members Modal */}
      <Modal isOpen={memberModal.isOpen} onClose={memberModal.onClose} size="sm">
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(4px)" />
        <ModalContent borderRadius="xl">
          <ModalHeader fontSize="md" fontWeight="600" pb={2}>Manage Members</ModalHeader>
          <ModalCloseButton />
          <Divider />
          <ModalBody py={5}>
            <VStack align="stretch" spacing={4}>
              <Box>
                <Text fontSize="xs" fontWeight="600" color="gray.600" mb={2}>Current Members</Text>
                {project.members.length === 0 ? (
                  <Text fontSize="xs" color="gray.400">No members added yet</Text>
                ) : (
                  <Wrap spacing={2}>
                    {project.members.map(m => (
                      <WrapItem key={m.id}>
                        <Tag size="sm" bg="gray.900" color="white" border="1px solid" borderColor="gray.900" borderRadius="md">
                          <TagLabel fontSize="xs">{m.name}</TagLabel>
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                )}
              </Box>
              <Divider />
              <Box>
                <Text fontSize="xs" fontWeight="600" color="gray.600" mb={2}>Add Members</Text>
                <Text fontSize="xs" color="gray.400" mb={3}>Click to add or remove</Text>
                <Wrap spacing={2}>
                  {allUsers.filter(u => u.id !== user?.id).map(u => {
                    const isMember = project.members.some(m => m.id === u.id)
                    return (
                      <WrapItem key={u.id}>
                        <Tag size="sm" cursor="pointer" borderRadius="md"
                          bg={isMember ? 'gray.900' : 'gray.100'}
                          color={isMember ? 'white' : 'gray.600'}
                          border="1px solid" borderColor={isMember ? 'gray.900' : 'gray.200'}
                          onClick={() => toggleMember(u.id)} _hover={{ opacity: 0.8 }} transition="all 0.15s">
                          <TagLabel fontSize="xs">{u.name}</TagLabel>
                        </Tag>
                      </WrapItem>
                    )
                  })}
                </Wrap>
              </Box>
            </VStack>
          </ModalBody>
          <Divider />
          <ModalFooter>
            <Button size="sm" bg="gray.900" color="white" _hover={{ bg: 'gray.700' }} onClick={memberModal.onClose}>Done</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Layout>
  )
}
