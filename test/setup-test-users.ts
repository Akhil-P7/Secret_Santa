import {randomBytes} from "node:crypto";
import {existsSync,appendFileSync} from "node:fs";
import {createInterface} from "node:readline/promises";
import {stdin,stdout} from "node:process";
import {signUp,confirmSignUp,resendSignUpCode} from "aws-amplify/auth";
import {configureSandbox,credentials,file} from "./identities.ts";

const rl=createInterface({input:stdin,output:stdout});
async function setup(){
  configureSandbox();
  const vars=existsSync(file)?credentials():{};
  const gmail=(await rl.question("Base Gmail address (without +alias): ")).trim().toLowerCase();
  if(!/^[a-z0-9.]+@gmail\.com$/.test(gmail)) throw Error("Invalid Gmail address");
  const base=gmail.split("@")[0];
  for(let i=1;i<=5;i++){
    const username=base+"+santa"+i+"@gmail.com";
    if(vars["SANTA_EMAIL_"+i] && vars["SANTA_EMAIL_"+i]!==username) throw Error("Existing account belongs to a different mailbox");
    if(vars["SANTA_CONFIRMED_"+i]==="yes") continue;
    const previous=vars["SANTA_PASSWORD_"+i];
    const password=previous??randomBytes(30).toString("base64url")+"!9aA";
    // Persist before the network call so resuming never loses a generated password.
    if(!previous) appendFileSync(file,"\nSANTA_EMAIL_"+i+"="+username+"\nSANTA_PASSWORD_"+i+"="+password+"\n",{mode:0o600});
    try {
      await signUp({username,password,options:{userAttributes:{email:username}}});
    } catch(e){
      if (!previous || !(e instanceof Error) || e.name!=="UsernameExistsException") throw e;
      const response=await rl.question("Alias "+i+" exists. Resend code? [y/N] ");
      if(response.trim().toLowerCase()==="y") await resendSignUpCode({username});
    }
    for(;;){
      const confirmationCode=(await rl.question("Code for alias "+i+" (blank to pause): ")).trim();
      if(!confirmationCode) return;
      try {
        const confirmed=await confirmSignUp({username,confirmationCode});
        if(!confirmed.isSignUpComplete) throw Error("Incomplete");
        break;
      } catch(e){
        if(!(e instanceof Error) || e.name!=="CodeMismatchException") throw e;
        console.log("Incorrect code. Try again.");
      }
    }
    appendFileSync(file,"SANTA_CONFIRMED_"+i+"=yes\n");
    console.log("Confirmed alias "+i);
  }
  console.log("Five sandbox aliases ready.");
}
try {await setup();}
catch(e) {
  const kind=e instanceof Error && /^[A-Za-z]+Exception$/.test(e.name) ? e.name : "setup error";
  console.error("Stopped ("+kind+"). Check backend sandbox outputs, Git ignore rules, Gmail address and code. Rerun to resume.");
  process.exitCode=1;
} finally {rl.close();}
