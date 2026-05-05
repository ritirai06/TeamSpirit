import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Box, Flex, Text, Input, Button, VStack, FormControl, FormLabel,
  Alert, AlertIcon, Select, HStack
} from '@chakra-ui/react'
import { Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Member' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await signup(form.name, form.email, form.password, form.role)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed')
    } finally { setLoading(false) }
  }

  return (
    <Flex minH="100vh" bg="#f7f8fa" align="center" justify="center" p={8}>
      <Box w="100%" maxW="380px">
        <HStack spacing={2} mb={8}>
          <Flex w={7} h={7} bg="gray.900" borderRadius="md" align="center" justify="center">
            <Zap size={13} color="white" />
          </Flex>
          <Text fontWeight="700" fontSize="sm" color="gray.900">TeamSpirit</Text>
        </HStack>

        <Box mb={7}>
          <Text fontSize="xl" fontWeight="700" color="gray.900">Create account</Text>
          <Text fontSize="sm" color="gray.400" mt={1}>Get started with TeamSpirit</Text>
        </Box>

        {error && (
          <Alert status="error" borderRadius="lg" mb={5} fontSize="sm" py={2.5}>
            <AlertIcon boxSize={4} />{error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <VStack spacing={4} align="stretch">
            <FormControl isRequired>
              <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Full Name</FormLabel>
              <Input size="sm" borderRadius="lg" placeholder="Jane Doe" bg="white" borderColor="gray.200"
                _focus={{ borderColor: 'gray.400', boxShadow: 'none' }}
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </FormControl>
            <FormControl isRequired>
              <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Email address</FormLabel>
              <Input size="sm" borderRadius="lg" type="email" placeholder="you@company.com" bg="white" borderColor="gray.200"
                _focus={{ borderColor: 'gray.400', boxShadow: 'none' }}
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </FormControl>
            <FormControl isRequired>
              <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Password</FormLabel>
              <Input size="sm" borderRadius="lg" type="password" placeholder="••••••••" bg="white" borderColor="gray.200"
                _focus={{ borderColor: 'gray.400', boxShadow: 'none' }}
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </FormControl>
            <FormControl>
              <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Role</FormLabel>
              <Select size="sm" borderRadius="lg" bg="white" borderColor="gray.200"
                _focus={{ borderColor: 'gray.400', boxShadow: 'none' }}
                value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="Member">Member</option>
                <option value="Admin">Admin</option>
              </Select>
            </FormControl>
            <Button type="submit" size="sm" w="100%" bg="gray.900" color="white" _hover={{ bg: 'gray.700' }}
              isLoading={loading} loadingText="Creating..." fontWeight="500" borderRadius="lg" mt={1}>
              Create Account
            </Button>
          </VStack>
        </form>

        <Text fontSize="xs" color="gray.400" mt={6} textAlign="center">
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#374151', fontWeight: '600' }}>Sign in</Link>
        </Text>
      </Box>
    </Flex>
  )
}
