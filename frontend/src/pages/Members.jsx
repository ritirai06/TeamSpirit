import { useEffect, useState } from 'react'
import {
  Box, Flex, Text, VStack, HStack, Button, Input, Select, Badge,
  Avatar, Divider, Alert, AlertIcon, Grid,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter,
  ModalCloseButton, useDisclosure, FormControl, FormLabel
} from '@chakra-ui/react'
import { Plus, Mail, Shield } from 'lucide-react'
import api from '../api/axios'
import Layout from '../components/Layout'

export default function Members() {
  const { isOpen, onOpen, onClose } = useDisclosure()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Member' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchMembers = async () => {
    try {
      const res = await api.get('/users')
      setMembers(res.data)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchMembers() }, [])

  const handleAdd = async () => {
    setError(''); setSubmitting(true)
    try {
      await api.post('/auth/signup', form)
      setForm({ name: '', email: '', password: '', role: 'Member' })
      onClose(); fetchMembers()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add member')
    } finally { setSubmitting(false) }
  }

  const ROLE_BADGE = {
    Admin:  { bg: 'gray.900', color: 'white' },
    Member: { bg: 'gray.100', color: 'gray.600' },
  }

  return (
    <Layout>
      <Flex justify="space-between" align="center" mb={6}>
        <Box>
          <Text fontSize="lg" fontWeight="700" color="gray.900">Members</Text>
          <Text fontSize="sm" color="gray.400" mt={0.5}>{members.length} total members</Text>
        </Box>
        <Button size="sm" leftIcon={<Plus size={13} />} onClick={onOpen}
          bg="gray.900" color="white" _hover={{ bg: 'gray.700' }} fontWeight="500">
          Add Member
        </Button>
      </Flex>

      <Grid templateColumns={{ base: '1fr', md: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' }} gap={4}>
        {loading
          ? Array(4).fill(0).map((_, i) => (
              <Box key={i} bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl" p={5} h="120px" />
            ))
          : members.map(m => {
              const badge = ROLE_BADGE[m.role] || ROLE_BADGE.Member
              return (
                <Box key={m.id} bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl" p={5} _hover={{ shadow: 'sm' }} transition="all 0.15s">
                  <HStack spacing={3} mb={3}>
                    <Avatar size="sm" name={m.name} bg="gray.200" color="gray.700" />
                    <Box flex={1} minW={0}>
                      <Text fontSize="sm" fontWeight="600" color="gray.800" noOfLines={1}>{m.name}</Text>
                      <Badge fontSize="9px" bg={badge.bg} color={badge.color} borderRadius="sm" px={1.5} display="inline-flex" alignItems="center" gap={1}>
                        <Shield size={8} />{m.role}
                      </Badge>
                    </Box>
                  </HStack>
                  <Divider borderColor="gray.50" mb={3} />
                  <HStack spacing={1.5} color="gray.400">
                    <Mail size={11} />
                    <Text fontSize="xs" noOfLines={1}>{m.email}</Text>
                  </HStack>
                </Box>
              )
            })
        }
      </Grid>

      <Modal isOpen={isOpen} onClose={onClose} size="sm">
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(4px)" />
        <ModalContent borderRadius="xl">
          <ModalHeader fontSize="md" fontWeight="600" pb={2}>Add New Member</ModalHeader>
          <ModalCloseButton />
          <Divider />
          <ModalBody py={5}>
            {error && <Alert status="error" borderRadius="lg" mb={4} fontSize="sm"><AlertIcon />{error}</Alert>}
            <VStack spacing={4} align="stretch">
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Full Name</FormLabel>
                <Input size="sm" borderRadius="lg" placeholder="e.g. Priya Sharma" borderColor="gray.200"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </FormControl>
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Email</FormLabel>
                <Input size="sm" borderRadius="lg" type="email" placeholder="priya@example.com" borderColor="gray.200"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </FormControl>
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Password</FormLabel>
                <Input size="sm" borderRadius="lg" type="password" placeholder="Min 6 characters" borderColor="gray.200"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1}>Role</FormLabel>
                <Select size="sm" borderRadius="lg" borderColor="gray.200"
                  value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option>Member</option>
                  <option>Admin</option>
                </Select>
              </FormControl>
            </VStack>
          </ModalBody>
          <Divider />
          <ModalFooter gap={2}>
            <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button size="sm" bg="gray.900" color="white" _hover={{ bg: 'gray.700' }}
              isLoading={submitting} onClick={handleAdd}
              isDisabled={!form.name || !form.email || !form.password}>
              Add Member
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Layout>
  )
}
