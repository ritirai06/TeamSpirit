import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Box, Flex, Text, Input, Button, VStack, HStack, FormControl, FormLabel,
  Alert, AlertIcon, Divider, InputGroup, InputRightElement, IconButton, Tag, TagLabel
} from '@chakra-ui/react'
import { Eye, EyeOff, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      const d = err.response?.data?.detail
      setError(!d || d === 'Not Found' ? 'Invalid email or password' : d)
    } finally { setLoading(false) }
  }

  const fill = (email, password) => setForm({ email, password })

  return (
    <Flex minH="100vh" bg="#f7f8fa">
      {/* Left panel */}
      <Flex
        display={{ base: 'none', lg: 'flex' }}
        w="45%" bg="gray.900" direction="column"
        justify="space-between" p={12}
      >
        <HStack spacing={2.5}>
          <Flex w={8} h={8} bg="white" borderRadius="md" align="center" justify="center">
            <Zap size={15} color="#111827" />
          </Flex>
          <Text color="white" fontWeight="700" fontSize="sm">TeamSpirit</Text>
        </HStack>
        <Box>
          <Text color="white" fontSize="3xl" fontWeight="700" lineHeight="1.2" mb={4}>
            Manage your team.<br />Ship with confidence.
          </Text>
          <Text color="whiteAlpha.500" fontSize="sm" lineHeight="1.7">
            Track projects, assign tasks, and hit every deadline — all in one minimal workspace.
          </Text>
        </Box>
        <HStack spacing={3}>
          {['Projects', 'Tasks', 'Team'].map(l => (
            <Box key={l} px={3} py={2} bg="whiteAlpha.100" borderRadius="md">
              <Text color="whiteAlpha.700" fontSize="xs" fontWeight="500">{l}</Text>
            </Box>
          ))}
        </HStack>
      </Flex>

      {/* Right panel */}
      <Flex flex={1} align="center" justify="center" p={8}>
        <Box w="100%" maxW="380px">
          <Box mb={8}>
            <Text fontSize="xl" fontWeight="700" color="gray.900">Sign in</Text>
            <Text fontSize="sm" color="gray.400" mt={1}>Enter your credentials to continue</Text>
          </Box>

          {error && (
            <Alert status="error" borderRadius="lg" mb={5} fontSize="sm" py={2.5}>
              <AlertIcon boxSize={4} />
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <VStack spacing={4} align="stretch">
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Email address</FormLabel>
                <Input
                  type="email" placeholder="you@company.com" size="sm" borderRadius="lg"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  bg="white" borderColor="gray.200" _focus={{ borderColor: 'gray.400', boxShadow: 'none' }}
                />
              </FormControl>
              <FormControl isRequired>
                <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Password</FormLabel>
                <InputGroup size="sm">
                  <Input
                    type={show ? 'text' : 'password'} placeholder="••••••••" borderRadius="lg"
                    value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                    bg="white" borderColor="gray.200" _focus={{ borderColor: 'gray.400', boxShadow: 'none' }}
                  />
                  <InputRightElement>
                    <IconButton size="xs" variant="ghost" icon={show ? <EyeOff size={13} /> : <Eye size={13} />}
                      onClick={() => setShow(!show)} color="gray.400" aria-label="toggle" />
                  </InputRightElement>
                </InputGroup>
              </FormControl>
              <Button
                type="submit" size="sm" w="100%" bg="gray.900" color="white"
                _hover={{ bg: 'gray.700' }} isLoading={loading} loadingText="Signing in..."
                fontWeight="500" borderRadius="lg" mt={1}
              >
                Sign In
              </Button>
            </VStack>
          </form>

          <Box mt={6}>
            <Text fontSize="10px" fontWeight="600" color="gray.400" textTransform="uppercase" letterSpacing="wider" mb={2.5}>Quick Demo</Text>
            <HStack spacing={2}>
              {[
                { label: 'Admin', email: 'admin@teamspirit.com', pw: 'admin123' },
                { label: 'Bob', email: 'bob@teamspirit.com', pw: 'member123' },
                { label: 'Carol', email: 'carol@teamspirit.com', pw: 'member123' },
              ].map(d => (
                <Tag key={d.label} size="sm" cursor="pointer" bg="white" border="1px solid" borderColor="gray.200"
                  borderRadius="md" _hover={{ borderColor: 'gray.400' }} transition="all 0.15s"
                  onClick={() => fill(d.email, d.pw)}>
                  <TagLabel fontSize="xs" color="gray.600" fontWeight="500">{d.label}</TagLabel>
                </Tag>
              ))}
            </HStack>
          </Box>

          <Text fontSize="xs" color="gray.400" mt={6} textAlign="center">
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: '#374151', fontWeight: '600' }}>Sign up</Link>
          </Text>
        </Box>
      </Flex>
    </Flex>
  )
}
