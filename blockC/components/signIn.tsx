
import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
 
export function SignIn() {
  const { signIn } = useAuthActions();
 
  return (
  <>
  <button onClick={() => void signIn("github")}>Sign in with GitHub</button>
   </>
  )
   
  
}