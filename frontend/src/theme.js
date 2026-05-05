import { extendTheme } from '@chakra-ui/react'

const theme = extendTheme({
  fonts: {
    heading: `'Inter', -apple-system, sans-serif`,
    body: `'Inter', -apple-system, sans-serif`,
  },
  colors: {
    brand: {
      50: '#f0f4ff',
      100: '#e0e9ff',
      500: '#4f6ef7',
      600: '#3d5ce8',
      700: '#2d4bd4',
    },
  },
  styles: {
    global: {
      body: { bg: '#f7f8fa', color: 'gray.800' },
    },
  },
  components: {
    Button: {
      defaultProps: { colorScheme: 'brand' },
      variants: {
        solid: {
          bg: 'gray.900',
          color: 'white',
          _hover: { bg: 'gray.700' },
          fontWeight: '500',
          fontSize: 'sm',
        },
        ghost: {
          color: 'gray.600',
          _hover: { bg: 'gray.100', color: 'gray.900' },
        },
        outline: {
          borderColor: 'gray.200',
          color: 'gray.700',
          _hover: { bg: 'gray.50' },
        },
      },
    },
    Input: {
      variants: {
        outline: {
          field: {
            borderColor: 'gray.200',
            bg: 'white',
            fontSize: 'sm',
            _focus: { borderColor: 'gray.400', boxShadow: '0 0 0 1px #9ca3af' },
            _hover: { borderColor: 'gray.300' },
          },
        },
      },
      defaultProps: { variant: 'outline' },
    },
    Select: {
      variants: {
        outline: {
          field: {
            borderColor: 'gray.200',
            bg: 'white',
            fontSize: 'sm',
            _focus: { borderColor: 'gray.400', boxShadow: '0 0 0 1px #9ca3af' },
          },
        },
      },
    },
  },
})

export default theme
