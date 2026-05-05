import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Box, Flex, Text, Grid, HStack, VStack, Button, Input, Textarea,
  Badge, Skeleton, SkeletonText, Divider, Wrap, WrapItem, Tag, TagLabel,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter,
  ModalCloseButton, useDisclosure, FormControl, FormLabel, Alert, AlertIcon
} from '@chakra-ui/react'
import { Plus, FolderOpen, Users, ArrowRight, Calendar } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'

export default function Projects() {
  const { user } = useAuth()
  const { isOpen, onOpen, onClose } = useDisclosure()
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', description: '', members: [] })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchData = async () => {
    try {
      const [pRes, uRes] = await Promise.all([
        api.get('/projects'),
        user?.role === 'Admin' ? api.get('/users') : Promise.resolve({ data: [] }),
      ])
      setProjects(pRes.data); setUsers(uRes.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  const toggleMember = (id) => setForm(f => ({
    ...f,
    members: f.members.includes(id) ? f.members.filter(m => m !== id) : [...f.members, id]
  }))

  const handleCreate = async () => {
    setError(''); setSubmitting(true)
    try {
      await api.post('/projects', form)
      setForm({ name: '', description: '', members: [] })
      onClose(); fetchData()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create project')
    } finally { setSubmitting(false) }
  }

  return (
    <Layout>
      <Flex justify="space-between" align="flex-start" mb={7}>
        <Box>
          <Text fontSize="xl" fontWeight="700" color="gray.900">Projects</Text>
          <Text fontSize="sm" color="gray.400" mt={0.5}>{projects.length} project{projects.length !== 1 ? 's' : ''}</Text>
        </Box>
        {user?.role === 'Admin' && (
          <Button leftIcon={<Plus size={14} />} size="sm" onClick={onOpen} bg="gray.900" color="white" _hover={{ bg: 'gray.700' }} fontWeight="500">
            New Project
          </Button>
        )}
      </Flex>

      {loading ? (
        <Grid templateColumns={{ base: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' }} gap={4}>
          {[1,2,3].map(i => <Box key={i} bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl" p={5}><SkeletonText noOfLines={3} spacing={3} /></Box>)}
        </Grid>
      ) : projects.length === 0 ? (
        <Flex bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl" p={16} align="center" justify="center" direction="column" gap={2}>
          <FolderOpen size={28} color="#d1d5db" />
          <Text fontSize="sm" color="gray.400">No projects yet</Text>
          {user?.role === 'Admin' && <Text fontSize="xs" color="gray.300">Create your first project to get started</Text>}
        </Flex>
      ) : (
        <Grid templateColumns={{ base: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' }} gap={4}>
          {projects.map(p => (
            <Link key={p.id} to={`/projects/${p.id}`} style={{ textDecoration: 'none' }}>
              <Box
                bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl" p={5}
                _hover={{ borderColor: 'gray.300', shadow: 'sm' }} transition="all 0.15s" h="100%"
              >
                <HStack justify="space-between" mb={3}>
                  <Flex w={8} h={8} bg="gray.100" borderRadius="lg" align="center" justify="center">
                    <FolderOpen size={14} color="#6b7280" />
                  </Flex>
                  <Badge fontSize="10px" bg="gray.100" color="gray.500" borderRadius="md" px={2} fontWeight="500">
                    {p.members.length} members
                  </Badge>
                </HStack>
                <Text fontSize="sm" fontWeight="600" color="gray.900" noOfLines={1} mb={1}>{p.name}</Text>
                <Text fontSize="xs" color="gray.400" noOfLines={2} mb={4}>{p.description || 'No description provided'}</Text>
                <Divider borderColor="gray.100" mb={3} />
                <Flex justify="space-between" align="center">
                  <Text fontSize="10px" color="gray.400">{p.createdByName}</Text>
                  <HStack spacing={1} color="gray.300">
                    <Calendar size={10} />
                    <Text fontSize="10px">{new Date(p.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}</Text>
                  </HStack>
                </Flex>
                {p.members.length > 0 && (
                  <Wrap mt={3} spacing={1}>
                    {p.members.slice(0, 3).map(m => (
                      <WrapItem key={m.id}>
                        <Tag size="sm" bg="gray.50" borderRadius="md" border="1px solid" borderColor="gray.100">
                          <TagLabel fontSize="10px" color="gray.500">{m.name}</TagLabel>
                        </Tag>
                      </WrapItem>
                    ))}
                    {p.members.length > 3 && (
                      <WrapItem>
                        <Tag size="sm" bg="gray.50" borderRadius="md" border="1px solid" borderColor="gray.100">
                          <TagLabel fontSize="10px" color="gray.400">+{p.members.length - 3}</TagLabel>
                        </Tag>
                      </WrapItem>
                    )}
                  </Wrap>
                )}
              </Box>
            </Link>
          ))}
        </Grid>
      )}

      {/* Create Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="md">
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(4px)" />
        <ModalContent borderRadius="xl" shadow="xl">
          <ModalHeader fontSize="md" fontWeight="600" pb={2}>New Project</ModalHeader>
          <ModalCloseButton />
          <Divider />
          <ModalBody py={5}>
            {error && <Alert status="error" borderRadius="lg" mb={4} fontSize="sm"><AlertIcon />{error}</Alert>}
            <VStack spacing={4} align="stretch">
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Project Name</FormLabel>
                <Input placeholder="e.g. Website Redesign" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} size="sm" borderRadius="lg" />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Description</FormLabel>
                <Textarea placeholder="Brief description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} size="sm" borderRadius="lg" rows={2} resize="none" />
              </FormControl>
              {users.filter(u => u.id !== user?.id).length > 0 && (
                <FormControl>
                  <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={2}>Members</FormLabel>
                  <Wrap spacing={2}>
                    {users.filter(u => u.id !== user?.id).map(u => (
                      <WrapItem key={u.id}>
                        <Tag
                          size="sm" cursor="pointer" borderRadius="md"
                          bg={form.members.includes(u.id) ? 'gray.900' : 'gray.100'}
                          color={form.members.includes(u.id) ? 'white' : 'gray.600'}
                          border="1px solid" borderColor={form.members.includes(u.id) ? 'gray.900' : 'gray.200'}
                          onClick={() => toggleMember(u.id)}
                          _hover={{ opacity: 0.85 }} transition="all 0.15s"
                        >
                          <TagLabel fontSize="xs">{u.name}</TagLabel>
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </FormControl>
              )}
            </VStack>
          </ModalBody>
          <Divider />
          <ModalFooter gap={2}>
            <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button size="sm" bg="gray.900" color="white" _hover={{ bg: 'gray.700' }} isLoading={submitting} onClick={handleCreate} isDisabled={!form.name}>
              Create Project
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Layout>
  )
}
