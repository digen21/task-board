# For the middlewares me mainly need followings:

- initPassport - For passport authentication (Cookie base authentication) (use cookie-parser)
- requestLogger - To log the request and response (use winston for logger)
- initCors - For the cors setup
- validate - For input body validation
- mongoSanitize - Function to sanitize the input for mongoose safe
- isAuth - function to pass in the routes (auth related)
- allowedRoles - function to pass in the routes (access related)
