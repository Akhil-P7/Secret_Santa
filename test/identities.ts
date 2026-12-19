import {readFileSync, lstatSync} from "node:fs";
import {parseEnv} from "node:util";
import {execFileSync} from "node:child_process";
import {Amplify} from "aws-amplify";
import {signIn} from "aws-amplify/auth";
import {cognitoUserPoolsTokenProvider} from "aws-amplify/auth/cognito";

export const file=".env.test.local";
export function configureSandbox(){
  const output=JSON.parse(readFileSync("amplify_outputs.json","utf8"));
  if (!/^amplify-secretsantasorted-backend-sandbox-[a-f0-9]+(?:-data[A-Za-z0-9]+-[A-Za-z0-9]+)?$/.test(output.custom?.sandboxIdentifier??"")
      || !/^ap-south-1_[a-zA-Z0-9]+$/.test(output.auth.user_pool_id)
      || !/^https:\/\/[a-z0-9-]+\.appsync-api\.ap-south-1\.amazonaws\.com\/graphql$/.test(output.data.url))
    throw Error("Run from the backend worktree with fresh backend sandbox outputs.");
  execFileSync("git",["check-ignore","-q","--",file]);
  Amplify.configure(output);
  const cache=new Map<string,string>();
  cognitoUserPoolsTokenProvider.setKeyValueStorage({
    async setItem(k:string,v:string){cache.set(k,v);},
    async getItem(k:string){return cache.get(k)??null;},
    async removeItem(k:string){cache.delete(k);},
    async clear(){cache.clear();},
  });
  return {output,cache};
}

export function credentials(){
  const stat=lstatSync(file);
  if (!stat.isFile() || stat.nlink!==1) throw Error("Expected a private credentials file");
  return parseEnv(readFileSync(file,"utf8"));
}
export async function sessions(){
  const {output,cache}=configureSandbox();
  const vars=credentials();
  const tokens:string[]=[];
  for(let i=1;i<=5;i++) {
    cache.clear();
    try {
      const username=vars["SANTA_EMAIL_"+i],password=vars["SANTA_PASSWORD_"+i];
      if(!username || !password) throw Error();
      const session=await signIn({username,password});
      if(!session.isSignedIn) throw Error();
      // AppSync uses only the user pool. Fetching AWS credentials here can reuse
      // the previous account's identity-pool session even after token storage clears.
      const token=(await cognitoUserPoolsTokenProvider.getTokens())?.idToken?.toString();
      if(!token) throw Error();
      tokens.push(token);
    } catch {throw Error("Sandbox sign-in failed for alias "+i+". Finish setup first.");}
    finally {cache.clear();}
  }
  return {output,tokens};
}
