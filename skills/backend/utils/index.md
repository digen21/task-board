# For the utils me mainly need followings:

- regexs - to validate the patterns like email etc
- ServerError - A Class for current error throwing from the service / controller
- CatchAsync - A wrapper to wrap the controller in order to avoid the try-catch everyWhere
- Global Error Handler - A function to catch the error at one place and return the formatted response
- Logger - A configuration to log (info, warn, error) in the application, to avoid using the console.log every where.
  - (Logging patter): logger.log("<Error message here>", { error, context})
