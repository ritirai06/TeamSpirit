import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Flex, Text, Input, Button, VStack, HStack, FormControl, FormLabel,
  InputGroup, InputRightElement, IconButton, Select, Alert, AlertIcon,
  Tag, TagLabel, Divider
} from '@chakra-ui/react'
import { Eye, EyeOff, Zap, CheckCircle, Users, BarChart2, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  { icon: CheckCircle, text: 'Track tasks with smart health indicators' },
  { icon: Users,       text: 'Manage teams with role-based access'      },
  { icon: BarChart2,   text: 'Dashboard with real-time insights'        },
  { icon: Shield,      text: 'Secure JWT authentication'                },
]

export default function Auth() {
  const { login, signup } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', role: 'Member' })

  const switchMode = (m) => { setError(''); setMode(m); setShowPw(false) }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await login(loginForm.email, loginForm.password)
      navigate('/dashboard')
    } catch (err) {
      const d = err.response?.data?.detail
      setError(!d || d === 'Not Found' ? 'Invalid email or password' : d)
    } finally { setLoading(false) }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await signup(signupForm.name, signupForm.email, signupForm.password, signupForm.role)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed')
    } finally { setLoading(false) }
  }

  const fillDemo = (email, password) => {
    setLoginForm({ email, password })
    setMode('login')
    setError('')
  }

  const inputStyle = {
    bg: 'white',
    borderColor: 'gray.200',
    fontSize: 'sm',
    _focus: { borderColor: 'gray.400', boxShadow: 'none' },
    _hover: { borderColor: 'gray.300' },
  }

  return (
    <Flex minH="100vh" bg="#f7f8fa">

      {/* ── Left panel ── */}
      <Flex
        display={{ base: 'none', lg: 'flex' }}
        w="50%" bg="gray.900"
        direction="column" justify="space-between" p={12}
      >
        {/* Logo */}
        <HStack spacing={2.5}>
          <Flex w={8} h={8} bg="white" borderRadius="lg" align="center" justify="center">
            <Zap size={15} color="#111827" />
          </Flex>
          <Text color="white" fontWeight="700" fontSize="sm" letterSpacing="tight">TeamSpirit</Text>
        </HStack>

        {/* Hero text */}
        <Box>
          <Text color="white" fontSize="3xl" fontWeight="700" lineHeight="1.25" mb={3}>
            Your team's command<br />center — simplified.
          </Text>
          <Text color="whiteAlpha.500" fontSize="sm" lineHeight="1.8" mb={8}>
            Assign tasks, track progress, and ship faster.<br />
            Built for small teams that move quickly.
          </Text>

          {/* Feature list */}
          <VStack spacing={3} align="stretch">
            {FEATURES.map(({ icon: Icon, text }) => (
              <HStack key={text} spacing={3}>
                <Flex w={7} h={7} bg="whiteAlpha.100" borderRadius="md" align="center" justify="center" flexShrink={0}>
                  <Icon size={13} color="white" strokeWidth={1.8} />
                </Flex>
                <Text color="whiteAlpha.700" fontSize="sm">{text}</Text>
              </HStack>
            ))}
          </VStack>
        </Box>

        {/* Stats row */}
        <HStack spacing={6}>
          {[['Projects', 'Unlimited'], ['Members', 'Per team'], ['Uptime', '99.9%']].map(([label, val]) => (
            <Box key={label}>
              <Text color="white" fontWeight="700" fontSize="lg">{val}</Text>
              <Text color="whiteAlpha.400" fontSize="xs">{label}</Text>
            </Box>
          ))}
        </HStack>
      </Flex>

      {/* ── Right panel ── */}
      <Flex flex={1} align="center" justify="center" p={8}>
        <Box w="100%" maxW="380px">

          {/* Mobile logo */}
          <HStack spacing={2} mb={8} display={{ base: 'flex', lg: 'none' }} justify="center">
            <Flex w={7} h={7} bg="gray.900" borderRadius="md" align="center" justify="center">
              <Zap size={13} color="white" />
            </Flex>
            <Text fontWeight="700" fontSize="sm" color="gray.900">TeamSpirit</Text>
          </HStack>

          {/* Toggle */}
          <Flex bg="gray.100" p={1} borderRadius="xl" mb={6}>
            {['login', 'signup'].map(m => (
              <Button key={m} flex={1} size="sm" borderRadius="lg"
                bg={mode === m ? 'white' : 'transparent'}
                color={mode === m ? 'gray.900' : 'gray.400'}
                shadow={mode === m ? 'sm' : 'none'}
                border="1px solid" borderColor={mode === m ? 'gray.200' : 'transparent'}
                fontWeight={mode === m ? '600' : '400'}
                _hover={{ color: 'gray.800', bg: mode === m ? 'white' : 'gray.200' }}
                onClick={() => switchMode(m)} transition="all 0.2s">
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </Button>
            ))}
          </Flex>

          {/* Heading */}
          <Box mb={5}>
            <Text fontSize="xl" fontWeight="700" color="gray.900">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </Text>
            <Text fontSize="xs" color="gray.400" mt={0.5}>
              {mode === 'login' ? 'Enter your credentials to continue' : 'Fill in the details to get started'}
            </Text>
          </Box>

          {/* Error */}
          {error && (
            <Alert status="error" borderRadius="lg" mb={4} fontSize="xs" py={2}>
              <AlertIcon boxSize={3.5} />{error}
            </Alert>
          )}

          {/* Login form */}
          {mode === 'login' && (
            <form onSubmit={handleLogin}>
              <VStack spacing={4} align="stretch">
                <FormControl isRequired>
                  <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Email address</FormLabel>
                  <Input size="sm" borderRadius="lg" type="email" placeholder="you@company.com"
                    value={loginForm.email} onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                    {...inputStyle} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Password</FormLabel>
                  <InputGroup size="sm">
                    <Input borderRadius="lg" type={showPw ? 'text' : 'password'} placeholder="••••••••"
                      value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                      {...inputStyle} />
                    <InputRightElement>
                      <IconButton size="xs" variant="ghost" color="gray.400" aria-label="toggle pw"
                        icon={showPw ? <EyeOff size={13} /> : <Eye size={13} />}
                        onClick={() => setShowPw(!showPw)} />
                    </InputRightElement>
                  </InputGroup>
                </FormControl>
                <Button type="submit" size="sm" w="100%" bg="gray.900" color="white" _hover={{ bg: 'gray.700' }}
                  isLoading={loading} loadingText="Signing in..." fontWeight="500" borderRadius="lg" mt={1}>
                  Sign In
                </Button>
              </VStack>
            </form>
          )}

          {/* Signup form */}
          {mode === 'signup' && (
            <form onSubmit={handleSignup}>
              <VStack spacing={4} align="stretch">
                <FormControl isRequired>
                  <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Full Name</FormLabel>
                  <Input size="sm" borderRadius="lg" placeholder="Jane Doe"
                    value={signupForm.name} onChange={e => setSignupForm({ ...signupForm, name: e.target.value })}
                    {...inputStyle} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Email address</FormLabel>
                  <Input size="sm" borderRadius="lg" type="email" placeholder="you@company.com"
                    value={signupForm.email} onChange={e => setSignupForm({ ...signupForm, email: e.target.value })}
                    {...inputStyle} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Password</FormLabel>
                  <InputGroup size="sm">
                    <Input borderRadius="lg" type={showPw ? 'text' : 'password'} placeholder="••••••••"
                      value={signupForm.password} onChange={e => setSignupForm({ ...signupForm, password: e.target.value })}
                      {...inputStyle} />
                    <InputRightElement>
                      <IconButton size="xs" variant="ghost" color="gray.400" aria-label="toggle pw"
                        icon={showPw ? <EyeOff size={13} /> : <Eye size={13} />}
                        onClick={() => setShowPw(!showPw)} />
                    </InputRightElement>
                  </InputGroup>
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="xs" fontWeight="600" color="gray.600" mb={1.5}>Role</FormLabel>
                  <Select size="sm" borderRadius="lg" value={signupForm.role}
                    onChange={e => setSignupForm({ ...signupForm, role: e.target.value })}
                    bg="white" borderColor="gray.200" fontSize="sm"
                    _focus={{ borderColor: 'gray.400', boxShadow: 'none' }}>
                    <option value="Member">Member</option>
                    <option value="Admin">Admin</option>
                  </Select>
                </FormControl>
                <Button type="submit" size="sm" w="100%" bg="gray.900" color="white" _hover={{ bg: 'gray.700' }}
                  isLoading={loading} loadingText="Creating account..." fontWeight="500" borderRadius="lg" mt={1}>
                  Create Account
                </Button>
              </VStack>
            </form>
          )}

          {/* Switch */}
          <Text fontSize="xs" color="gray.400" mt={5} textAlign="center">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <Box as="span" color="gray.700" fontWeight="600" cursor="pointer"
              _hover={{ textDecoration: 'underline', color: 'gray.900' }}
              onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </Box>
          </Text>

          {/* Demo logins */}
          {mode === 'login' && (
            <Box mt={6}>
              <HStack mb={3}>
                <Divider borderColor="gray.200" />
                <Text fontSize="10px" color="gray.400" whiteSpace="nowrap" px={2} fontWeight="500">QUICK DEMO</Text>
                <Divider borderColor="gray.200" />
              </HStack>
              <HStack spacing={2} justify="center">
                {[
                  { label: 'Admin (Riti)', email: 'admin@teamspirit.com', pw: 'admin123' },
                  { label: 'Riya', email: 'riya@teamspirit.com', pw: 'member123' },
                  { label: 'Rahul', email: 'rahul@teamspirit.com', pw: 'member123' },
                ].map(d => (
                  <Tag key={d.label} size="sm" cursor="pointer" bg="white" border="1px solid"
                    borderColor="gray.200" borderRadius="md" px={3} py={1.5}
                    _hover={{ borderColor: 'gray.400', bg: 'gray.50' }} transition="all 0.15s"
                    onClick={() => fillDemo(d.email, d.pw)}>
                    <TagLabel fontSize="xs" color="gray.600" fontWeight="500">{d.label}</TagLabel>
                  </Tag>
                ))}
              </HStack>
            </Box>
          )}
        </Box>
      </Flex>
    </Flex>
  )
}
