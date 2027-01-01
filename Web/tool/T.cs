using System;using System.Collections.Generic;using System.Globalization;using System.IO;using System.Linq;using System.Text;
using Microsoft.CodeAnalysis;using Microsoft.CodeAnalysis.CSharp;using Microsoft.CodeAnalysis.CSharp.Syntax;using Microsoft.CodeAnalysis.Operations;
static class T{
static CSharpCompilation comp;static HashSet<string> api=new();static HashSet<IParameterSymbol> mutated=new(SymbolEqualityComparer.Default);
static readonly HashSet<string> Bad=new("arguments,eval,let,function,with,yield,export,import,delete,package,var,typeof,default,super,debugger,extends,await,enum,instanceof,of".Split(','));
static string N(string n)=>Bad.Contains(n)?n+"$":n.Replace("@","");
static bool Own(ISymbol s)=>s.ContainingNamespace?.ToString()=="Krypta";
static string TN(ITypeSymbol t){if(t is ITypeParameterSymbol)return t.Name;if(Own(t))return "K_"+(t.ContainingType!=null?t.ContainingType.Name+"_":"")+t.Name;return "U."+(t.ContainingType!=null?t.ContainingType.Name+"_":"")+t.Name;}
static bool Int(ITypeSymbol t)=>t!=null&&(t.SpecialType is SpecialType.System_Int32 or SpecialType.System_Byte or SpecialType.System_Int64 or SpecialType.System_UInt32||t.TypeKind==TypeKind.Enum);
static bool Struct(ITypeSymbol t)=>t!=null&&t.IsValueType&&t.TypeKind==TypeKind.Struct&&t.SpecialType==SpecialType.None&&!t.IsTupleType&&t.OriginalDefinition.SpecialType!=SpecialType.System_Nullable_T;
static string Def(ITypeSymbol t){if(t is ITypeParameterSymbol)return "null";if(t.IsTupleType)return "["+string.Join(",",((INamedTypeSymbol)t).TupleElements.Select(e=>Def(e.Type)))+"]";if(t.SpecialType==SpecialType.System_Boolean)return "false";if(Struct(t))return $"new {TN(t)}()";if(t.IsValueType&&t.OriginalDefinition.SpecialType!=SpecialType.System_Nullable_T)return "0";return "null";}
static string Lit(object v)=>v switch{null=>"null",bool b=>b?"true":"false",string s=>Str(s),char c=>Str(c.ToString()),float f=>((double)Math.Round((decimal)f,7)).ToString("R",CultureInfo.InvariantCulture),double d=>d.ToString("R",CultureInfo.InvariantCulture),_=>Convert.ToString(v,CultureInfo.InvariantCulture)};
static string Str(string s)=>System.Text.Json.JsonSerializer.Serialize(s,new System.Text.Json.JsonSerializerOptions{Encoder=System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping});
static string MN(IMethodSymbol m){m=m.OriginalDefinition;while(m.OverriddenMethod!=null)m=m.OverriddenMethod;var same=m.ContainingType.GetMembers(m.Name).OfType<IMethodSymbol>().Count();var n=N(m.Name);if(Own(m.ContainingType)&&same>1&&m.MethodKind==MethodKind.Ordinary)n+="_"+string.Join("",m.Parameters.Select(p=>p.Type.Name.Replace("[]","")[0]))+m.Parameters.Length;return n;}
static bool Lval(IOperation o){while(o is IConversionOperation c&&c.OperatorMethod==null)o=c.Operand;return o is ILocalReferenceOperation or IParameterReferenceOperation or IFieldReferenceOperation or IArrayElementReferenceOperation||o is IPropertyReferenceOperation p&&(p.Arguments.Length>0||Own(p.Property)&&Auto(p.Property));}
static bool Auto(IPropertySymbol p)=>p.ContainingType.GetMembers().OfType<IFieldSymbol>().Any(f=>SymbolEqualityComparer.Default.Equals(f.AssociatedSymbol,p));
static string V(IOperation o){var s=E(o);return Struct(o.Type)&&Lval(o)?s+".$c()":s;}
static int tmp;
static string Ref(IOperation o){if(o is IDeclarationExpressionOperation d)o=d.Expression;if(o is IDiscardOperation)return "{v:0}";var s=E(o);return $"{{get v(){{return {s}}},set v($){{{s}=$}}}}";}
static List<string> outs=new();
static string Args(IEnumerable<IArgumentOperation> a,IMethodSymbol m){return string.Join(",",a.OrderBy(x=>x.Parameter.Ordinal).Select(x=>{if(x.Parameter.RefKind is RefKind.Out or RefKind.Ref){if(x.Value is IDeclarationExpressionOperation d&&d.Expression is ILocalReferenceOperation l)outs.Add(N(l.Local.Name));return Ref(x.Value);}if(Struct(x.Value.Type)&&Lval(x.Value)&&!(mutated.Contains(x.Parameter.OriginalDefinition)||m.MethodKind==MethodKind.Constructor))return E(x.Value);return V(x.Value);}));}
static string Call(IInvocationOperation i){var m=i.TargetMethod;var targs=m.TypeArguments.Length>0&&!m.ContainingType.ToString().StartsWith("System")?m.TypeArguments.Select(TN).ToList():new();var a=Args(i.Arguments,m);var full=string.Join(",",targs.Append(a).Where(x=>x!=""));
 if(m.MethodKind==MethodKind.DelegateInvoke)return $"{E(i.Instance)}({a})";if(m.MethodKind==MethodKind.LocalFunction)return $"{N(m.Name)}({a})";
 var ct=m.ContainingType;string ns=ct.ContainingNamespace?.ToString()??"";
 if(ns.StartsWith("System")||ct.SpecialType!=SpecialType.None){var fn=$"{ct.Name}_{m.Name}";api.Add("$b."+fn+"/"+m.Parameters.Length);var fmt=i.Instance!=null?E(i.Instance)+(a!=""?",":""):"";if(fn=="Array_Resize")return $"$b.{fn}({a},()=>{Def(m.TypeArguments[0])})";return $"$b.{fn}({fmt}{a})";}
 if(ct.Name=="Random"&&m.Name=="Range"&&Int(m.ReturnType))return $"U.Random.RangeInt({a})";if(!Own(ct))api.Add(TN(ct)+"."+m.Name+"/"+i.Arguments.Length);
 if(m.IsStatic)return $"{TN(ct)}.{MN(m)}({full})";
 if(i.Instance is IInstanceReferenceOperation&&i.Syntax is InvocationExpressionSyntax{Expression:MemberAccessExpressionSyntax{Expression:BaseExpressionSyntax}})return $"super.{MN(m)}({full})";
 return $"{E(i.Instance)}.{MN(m)}({full})";}
static string Idx(IPropertyReferenceOperation p,string set=null){var ct=p.Property.ContainingType;var i=E(p.Instance);var a=string.Join(",",p.Arguments.Select(x=>E(x.Value)));if(ct.Name is "Dictionary")return set==null?$"$b.get({i},{a})":$"$b.set({i},{a},{set})";if(Own(ct))return $"{i}.get_{p.Property.Parameters[0].Type.Name}({a})";return set==null?$"{i}[{a}]":$"({i}[{a}]={set})";}
static string Op(IOperation l,string op,IOperation r,ITypeSymbol t,string ls=null,string rs=null){ls??=E(l);rs??=E(r);if(op=="+"&&t.SpecialType==SpecialType.System_String){string q(IOperation x,string s){if(x is IBinaryOperation b&&b.Type.SpecialType==SpecialType.System_String||x.ConstantValue.HasValue)return s;var y=x;while(y is IConversionOperation c)y=c.Operand;return y.Type?.SpecialType==SpecialType.System_String?$"({s}??\"\")":s;}return $"({q(l,ls)}+{q(r,rs)})";}
 if(op=="/"&&Int(t))return $"Math.trunc({ls}/{rs})";if(op=="=="||op=="!=")op+="=";if(t?.SpecialType==SpecialType.System_Boolean&&op is "&" or "|"&&l.Type.SpecialType==SpecialType.System_Boolean)op+=op;return $"({ls}{op}{rs})";}
static string OpS(BinaryOperatorKind k)=>k switch{BinaryOperatorKind.Add=>"+",BinaryOperatorKind.Subtract=>"-",BinaryOperatorKind.Multiply=>"*",BinaryOperatorKind.Divide=>"/",BinaryOperatorKind.Remainder=>"%",BinaryOperatorKind.And=>"&",BinaryOperatorKind.Or=>"|",BinaryOperatorKind.ExclusiveOr=>"^",BinaryOperatorKind.LeftShift=>"<<",BinaryOperatorKind.RightShift=>">>",BinaryOperatorKind.ConditionalAnd=>"&&",BinaryOperatorKind.ConditionalOr=>"||",BinaryOperatorKind.Equals=>"==",BinaryOperatorKind.NotEquals=>"!=",BinaryOperatorKind.LessThan=>"<",BinaryOperatorKind.LessThanOrEqual=>"<=",BinaryOperatorKind.GreaterThan=>">",BinaryOperatorKind.GreaterThanOrEqual=>">=",_=>throw new Exception(k.ToString())};
static string Oper(IMethodSymbol m,params string[] a){var n=m.Name;if(m.ContainingType.Name=="Object")return n=="op_Equality"?$"$eq({a[0]},{a[1]})":n=="op_Inequality"?$"!$eq({a[0]},{a[1]})":$"!$eq({a[0]},null)";if(n=="op_Implicit")n="to"+m.ReturnType.Name;if(n=="op_Multiply"&&m.Parameters[0].Type.SpecialType==SpecialType.System_Single)return $"U.{m.ContainingType.Name}.{n}({a[1]},{a[0]})";if(n=="op_Multiply"&&m.ContainingType.Name=="Quaternion"&&m.Parameters[1].Type.Name=="Vector3")n="rot";api.Add($"U.{m.ContainingType.Name}.{n}");return $"U.{m.ContainingType.Name}.{n}({string.Join(",",a)})";}
static string Assign(IOperation t,string v){if(t is IPropertyReferenceOperation p&&p.Arguments.Length>0&&!Own(p.Property))return Idx(p,v);if(t is IDeclarationExpressionOperation d)return E(d)+"="+v;return $"{E(t)}={v}";}
static Stack<string> cond=new();
static string Init(IObjectOrCollectionInitializerOperation i,string o){var b=new StringBuilder();foreach(var x in i.Initializers){inits.Push(o);if(x is ISimpleAssignmentOperation a)b.Append(E(a)+";");else b.Append(E(x)+";");inits.Pop();}return b.ToString();}
static Stack<string> inits=new();
static string Pat(IPatternOperation p,string v)=>p switch{IDeclarationPatternOperation d=>(d.DeclaredSymbol!=null?Decl(d.DeclaredSymbol.Name,v,d.MatchedType):$"({v} instanceof {TN(d.MatchedType)})"),IConstantPatternOperation c=>$"({v}==={E(c.Value)})",INegatedPatternOperation n=>"!"+Pat(n.Pattern,v),_=>throw new Exception("pat "+p.Kind)};
static string Decl(string n,string v,ITypeSymbol t){outs.Add(N(n));return $"(({N(n)}={v}) instanceof {TN(t)})";}
static string Fn(IBlockOperation body,IEnumerable<IParameterSymbol> ps,bool arrow){var p=string.Join(",",ps.Select(x=>N(x.Name)));var save=outs;outs=new();var s=B(body);if(outs.Count>0)s="{let "+string.Join(",",outs.Distinct())+";"+s.Substring(1);outs=save;return $"({p}){(arrow?"=>":"")}{s}";}
static string E(IOperation o){
 if(o==null)return "null";if(o.ConstantValue.HasValue&&o is not IDeclarationExpressionOperation)return o.ConstantValue.Value==null&&o.Type?.IsValueType==true?Def(o.Type):NumNeg(Lit(o.ConstantValue.Value));
 switch(o){
 case IParenthesizedOperation p:return E(p.Operand);
 case IInstanceReferenceOperation r:return r.ReferenceKind==InstanceReferenceKind.ImplicitReceiver?inits.Peek():"this";
 case ILocalReferenceOperation l:return N(l.Local.Name);
 case IParameterReferenceOperation p:return N(p.Parameter.Name)+(p.Parameter.RefKind is RefKind.Ref or RefKind.Out?".v":"");
 case IFieldReferenceOperation f:{if(f.Field.ContainingType.IsTupleType){int k=((INamedTypeSymbol)f.Field.ContainingType).TupleElements.Select((e,i)=>(e,i)).First(z=>z.e.Name==f.Field.Name||z.e.CorrespondingTupleField?.Name==f.Field.Name).i;return $"{E(f.Instance)}[{k}]";}if(!Own(f.Field))api.Add(TN(f.Field.ContainingType)+"."+f.Field.Name);return (f.Field.IsStatic?TN(f.Field.ContainingType):E(f.Instance))+"."+N(f.Field.Name);}
 case IPropertyReferenceOperation p:{if(p.Arguments.Length>0)return Idx(p);var ct=p.Property.ContainingType;var ns=ct.ContainingNamespace.ToString();if(ns.StartsWith("System")){if(p.Property.Name is "Count"&&ct.Name is "Dictionary" or "HashSet")return E(p.Instance)+".size";if(p.Property.Name is "Count" or "Length")return E(p.Instance)+".length";api.Add("$b."+ct.Name+"_"+p.Property.Name);return $"$b.{ct.Name}_{p.Property.Name}({(p.Instance==null?"":E(p.Instance))})";}if(!Own(p.Property))api.Add(TN(ct)+"."+p.Property.Name);return (p.Property.IsStatic?TN(ct):E(p.Instance))+"."+N(p.Property.Name);}
 case IArrayElementReferenceOperation a:return $"{E(a.ArrayReference)}[{string.Join("][",a.Indices.Select(E))}]";
 case IInvocationOperation i:return Call(i);
 case IConversionOperation c:{var s=E(c.Operand);if(c.OperatorMethod!=null)return Oper(c.OperatorMethod,s);if(c.IsTryCast)return $"$as({s},{TN(c.Type)})";if(Int(c.Type)&&c.Operand.Type?.SpecialType is SpecialType.System_Single or SpecialType.System_Double)return $"Math.trunc({s})";return s;}
 case IBinaryOperation b:{if(b.OperatorMethod!=null&&b.OperatorMethod.ContainingType.SpecialType==SpecialType.None)return Oper(b.OperatorMethod,E(b.LeftOperand),E(b.RightOperand));return Op(b.LeftOperand,OpS(b.OperatorKind),b.RightOperand,b.Type);}
 case IUnaryOperation u:{if(u.OperatorMethod!=null)return Oper(u.OperatorMethod,E(u.Operand));return (u.OperatorKind==UnaryOperatorKind.Not?"!":u.OperatorKind==UnaryOperatorKind.Minus?"-":u.OperatorKind==UnaryOperatorKind.Plus?"+":u.OperatorKind==UnaryOperatorKind.BitwiseNegation?"~":throw new Exception(u.OperatorKind.ToString()))+$"({E(u.Operand)})";}
 case IIncrementOrDecrementOperation n:{var x=E(n.Target);var q=n.Kind==OperationKind.Increment?"++":"--";return n.IsPostfix?$"({x}{q})":$"({q}{x})";}
 case ISimpleAssignmentOperation a:return $"({Assign(a.Target,V(a.Value))})";
 case ICompoundAssignmentOperation c:{string v;var l=E(c.Target);var r=E(c.Value);if(c.OperatorMethod!=null&&c.OperatorMethod.ContainingType.SpecialType==SpecialType.None)v=Oper(c.OperatorMethod,l,r);else v=Op(c.Target,OpS(c.OperatorKind),c.Value,c.Type,l,r);return $"({Assign(c.Target,v)})";}
 case IConditionalOperation c:return $"({E(c.Condition)}?{V(c.WhenTrue)}:{V(c.WhenFalse)})";
 case ICoalesceOperation c:return $"({E(c.Value)}??{E(c.WhenNull)})";
 case ICoalesceAssignmentOperation c:return $"({E(c.Target)}??={E(c.Value)})";
 case IConditionalAccessOperation c:{var n="$t"+(tmp++);cond.Push(n);var w=E(c.WhenNotNull);cond.Pop();var d=c.Operation.Type.OriginalDefinition.SpecialType==SpecialType.System_Nullable_T||c.Operation.Type.TypeKind==TypeKind.Delegate;return $"(({n})=>{n}==null||{n}.dead?null:{w})({E(c.Operation)})";}
 case IConditionalAccessInstanceOperation:return cond.Peek();
 case IObjectCreationOperation n:{var t=n.Type;string s;if(t.ContainingNamespace.ToString().StartsWith("System"))s=t.Name switch{"List" or "Stack" or "Queue"=>n.Arguments.Length==1&&!Int(n.Arguments[0].Value.Type)?$"[...{E(n.Arguments[0].Value)}]":"[]","Dictionary"=>"new Map()","HashSet"=>"new Set()",_=>$"new U.Sys{t.Name}({Args(n.Arguments,n.Constructor)})"};else s=$"new {TN(t)}({Args(n.Arguments,n.Constructor)})";if(n.Initializer==null)return s;var v="$o"+(tmp++);return $"(()=>{{const {v}={s};{Init(n.Initializer,v)}return {v}}})()";}
 case ITypeParameterObjectCreationOperation n:return $"new {n.Type.Name}()";
 case IArrayCreationOperation a:{if(a.Initializer!=null)return E(a.Initializer);var et=((IArrayTypeSymbol)a.Type).ElementType;var d=a.DimensionSizes;if(d.Length==2)return $"Array.from({{length:{E(d[0])}}},()=>Array.from({{length:{E(d[1])}}},()=>{Def(et)}))";return $"Array.from({{length:{E(d[0])}}},()=>{Def(et)})";}
 case IArrayInitializerOperation a:return "["+string.Join(",",a.ElementValues.Select(V))+"]";
 case IDelegateCreationOperation d:return E(d.Target);
 case IAnonymousFunctionOperation f:{var ex=f.Body.Operations.Length==1&&f.Syntax is LambdaExpressionSyntax{ExpressionBody:not null};return "("+Fn(f.Body,f.Symbol.Parameters,true)+")";}
 case IMethodReferenceOperation m:{var n=MN(m.Method);if(m.Method.MethodKind==MethodKind.LocalFunction)return n;if(m.Method.ContainingType.ToString()=="int")return "$b.x";return m.Method.IsStatic?$"((...a)=>{TN(m.Method.ContainingType)}.{n}(...a))":$"((r)=>(...a)=>r.{n}(...a))({E(m.Instance)})";}
 case IDeclarationExpressionOperation d:{if(d.Expression is ILocalReferenceOperation l){outs.Add(N(l.Local.Name));return N(l.Local.Name);}return E(d.Expression);}
 case IDefaultValueOperation d:return Def(d.Type);
 case ITupleOperation t:return "["+string.Join(",",t.Elements.Select(V))+"]";
 case IIsPatternOperation p:return Pat(p.Pattern,E(p.Value));
 case IIsTypeOperation t:return $"({E(t.ValueOperand)} instanceof {TN(t.TypeOperand)})";
 case ITypeOfOperation t:return TN(t.TypeOperand);
 case IThrowOperation t:return $"$throw({E(t.Exception)})";
 case IMemberInitializerOperation m:return Init(m.Initializer,E(m.InitializedMember));
 case IObjectOrCollectionInitializerOperation:throw new Exception("init");
 default:throw new Exception("E "+o.Kind+" "+o.Syntax+" @"+o.Syntax.GetLocation().GetLineSpan());}}
static string NumNeg(string s)=>s.StartsWith("-")?$"({s})":s;
static string B(IOperation o){if(o is IBlockOperation b)return "{"+string.Join("\n",b.Operations.OfType<ILocalFunctionOperation>().Select(S).Concat(b.Operations.Where(x=>x is not ILocalFunctionOperation).Select(S)))+"}";return "{"+S(o)+"}";}
static string Vars(IVariableDeclarationGroupOperation g)=>"let "+string.Join(",",g.Declarations.SelectMany(d=>d.Declarators).Select(d=>{var i=d.Initializer??((IVariableDeclarationOperation)d.Parent).Initializer;return N(d.Symbol.Name)+"="+(i!=null?V(i.Value):Def(d.Symbol.Type));}));
static string S(IOperation o){switch(o){
 case null:case IEmptyOperation:return ";";
 case IBlockOperation b:return B(b);
 case IVariableDeclarationGroupOperation g:return Vars(g)+";";
 case IExpressionStatementOperation e:return E(e.Operation)+";";
 case IReturnOperation r:return r.ReturnedValue==null?"return;":$"return {V(r.ReturnedValue)};";
 case IBranchOperation b:return b.BranchKind==BranchKind.Break?"break;":"continue;";
 case IConditionalOperation c:return $"if({E(c.Condition)}){B(c.WhenTrue)}"+(c.WhenFalse!=null?$"else {B(c.WhenFalse)}":"");
 case IForLoopOperation f:{var bf=f.Before.Length==0?"":f.Before[0] is IVariableDeclarationGroupOperation g?Vars(g)+(f.Before.Length>1?throw new Exception("for"):""):string.Join(",",f.Before.Select(x=>S(x).TrimEnd(';')));return $"for({bf};{(f.Condition!=null?E(f.Condition):"")};{string.Join(",",f.AtLoopBottom.Select(x=>S(x).TrimEnd(';')))}){B(f.Body)}";}
 case IForEachLoopOperation f:{var d=(IVariableDeclaratorOperation)f.LoopControlVariable;return $"for(const {N(d.Symbol.Name)} of {E(f.Collection)}){B(f.Body)}";}
 case IWhileLoopOperation w:return w.ConditionIsTop?$"while({E(w.Condition)}){B(w.Body)}":$"do{B(w.Body)}while({E(w.Condition)});";
 case ISwitchOperation s:return $"switch({E(s.Value)}){{"+string.Join("\n",s.Cases.OrderBy(c=>c.Clauses.Any(x=>x is IDefaultCaseClauseOperation)?1:0).Select(c=>string.Concat(c.Clauses.Select(x=>x is IDefaultCaseClauseOperation?"default:":$"case {E(((ISingleValueCaseClauseOperation)x).Value)}:"))+"{"+string.Join("\n",c.Body.Select(S))+"}"))+"}";
 case ILocalFunctionOperation l:return $"const {N(l.Symbol.Name)}={Fn(l.Body,l.Symbol.Parameters,true)};";
 case ITryOperation t:return "try"+B(t.Body)+string.Concat(t.Catches.Select(c=>$"catch({((c.ExceptionDeclarationOrExpression as IVariableDeclaratorOperation)?.Symbol.Name??"_")}){B(c.Handler)}"))+(t.Finally!=null?"finally"+B(t.Finally):"");
 default:return E(o)+";";}}
static string Mod(INamedTypeSymbol t,StringBuilder st){var sb=new StringBuilder();SemanticModel M(SyntaxNode n)=>comp.GetSemanticModel(n.SyntaxTree);
 var baseT=t.BaseType!=null&&t.BaseType.SpecialType==SpecialType.None&&!t.IsValueType?TN(t.BaseType):null;sb.Append($"class {TN(t)}{(baseT!=null?" extends "+baseT:"")}{{\n");
 var fi=new StringBuilder();var fields=new List<string>();
 foreach(var m in t.GetMembers()){if(m is IFieldSymbol f&&!f.IsConst){string name;EqualsValueClauseSyntax ini=null;if(f.AssociatedSymbol is IPropertySymbol ap){name=N(ap.Name);ini=(ap.DeclaringSyntaxReferences[0].GetSyntax() as PropertyDeclarationSyntax)?.Initializer;}else{if(f.IsImplicitlyDeclared)continue;name=N(f.Name);ini=(f.DeclaringSyntaxReferences[0].GetSyntax() as VariableDeclaratorSyntax)?.Initializer;}
   var v=ini!=null?V(((ISymbolInitializerOperation)M(ini).GetOperation(ini)).Value):Def(f.Type);if(f.IsStatic)st.Append($"{TN(t)}.{name}={v};\n");else{fi.Append($"this.{name}={v};");fields.Add(name);}}}
 var ctors=t.InstanceConstructors.Where(c=>!c.IsImplicitlyDeclared).ToList();if(ctors.Count>1)throw new Exception("ctors "+t);
 if(ctors.Count==1){var c=(ConstructorDeclarationSyntax)ctors[0].DeclaringSyntaxReferences[0].GetSyntax();var op=(IConstructorBodyOperation)M(c).GetOperation(c);var ps=string.Join(",",ctors[0].Parameters.Select(p=>N(p.Name)));var save=outs;outs=new();var sup="";if(baseT!=null){sup="super();";if(op.Initializer is IExpressionStatementOperation es&&es.Operation is IInvocationOperation bi)sup=$"super({Args(bi.Arguments,bi.TargetMethod)});";}
   var body=B(op.BlockBody??op.ExpressionBody);if(t.IsValueType)sb.Append($"constructor({ps}){{{fi}if(arguments.length===0)return;{body}}}\n");else sb.Append($"constructor({ps}){{{sup}{(outs.Count>0?"let "+string.Join(",",outs.Distinct())+";":"")}{fi}{body}}}\n");outs=save;}
 else sb.Append($"constructor(){{{(baseT!=null?"super();":"")}{fi}}}\n");
 if(t.IsValueType)sb.Append($"$c(){{const o=new {TN(t)}();{string.Concat(fields.Select((n,i)=>{var ty=t.GetMembers().OfType<IFieldSymbol>().First(f=>N(f.Name)==n).Type;return $"o.{n}=this.{n}{(Struct(ty)?".$c()":"")};";}))}return o}}\n");
 foreach(var m in t.GetMembers()){if(m is IMethodSymbol ms&&ms.MethodKind==MethodKind.Ordinary&&!ms.IsAbstract&&ms.DeclaringSyntaxReferences.Length>0){var d=(MethodDeclarationSyntax)ms.DeclaringSyntaxReferences[0].GetSyntax();var op=(IMethodBodyOperation)M(d).GetOperation(d);var f=Fn(op.BlockBody??op.ExpressionBody,ms.Parameters,false);if(ms.TypeParameters.Length>0)f="("+string.Join(",",ms.TypeParameters.Select(p=>p.Name))+(ms.Parameters.Length>0?",":"")+f.Substring(1);sb.Append($"{(ms.IsStatic?"static ":"")}{MN(ms)}{f}\n");}
  else if(m is IPropertySymbol p&&!Auto(p)){var d=(BasePropertyDeclarationSyntax)p.DeclaringSyntaxReferences[0].GetSyntax();IBlockOperation body;ArrowExpressionClauseSyntax ar=d is PropertyDeclarationSyntax pd?pd.ExpressionBody:((IndexerDeclarationSyntax)d).ExpressionBody;if(ar==null)throw new Exception("prop "+p);body=(IBlockOperation)M(ar).GetOperation(ar);if(p.IsIndexer)sb.Append($"get_{p.Parameters[0].Type.Name}{Fn(body,p.Parameters,false)}\n");else sb.Append($"{(p.IsStatic?"static ":"")}get {N(p.Name)}{Fn(body,Array.Empty<IParameterSymbol>(),false)}\n");}}
 sb.Append("}\n");return sb.ToString();}
static void Main(string[] a){var po=new CSharpParseOptions(LanguageVersion.CSharp9,preprocessorSymbols:new[]{"ENABLE_INPUT_SYSTEM"});var files=Directory.GetFiles(a[0],"*.cs",SearchOption.AllDirectories).OrderBy(x=>x).ToList();
 var fake=File.ReadAllText(a[1])+"\npublic static class Program{public static System.Collections.Generic.HashSet<string> Warn=new();}";var trees=files.Select(f=>CSharpSyntaxTree.ParseText(File.ReadAllText(f),po,f)).Append(CSharpSyntaxTree.ParseText(fake,po,"Fake.cs")).ToList();
 var refs=((string)AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES")).Split(':').Where(x=>!x.Contains("CodeAnalysis")).Select(x=>MetadataReference.CreateFromFile(x));comp=CSharpCompilation.Create("k",trees,refs,new CSharpCompilationOptions(OutputKind.DynamicallyLinkedLibrary));
 var er=comp.GetDiagnostics().Where(d=>d.Severity==DiagnosticSeverity.Error).Take(10).ToList();if(er.Count>0){er.ForEach(Console.WriteLine);return;}
 foreach(var t in trees){var m=comp.GetSemanticModel(t);foreach(var n in t.GetRoot().DescendantNodes()){ExpressionSyntax l=n is AssignmentExpressionSyntax s?s.Left:n is PostfixUnaryExpressionSyntax u?u.Operand:n is PrefixUnaryExpressionSyntax q&&(q.IsKind(SyntaxKind.PreIncrementExpression)||q.IsKind(SyntaxKind.PreDecrementExpression))?q.Operand:null;while(l is MemberAccessExpressionSyntax ma){l=ma.Expression;if(m.GetSymbolInfo(l).Symbol is IParameterSymbol p)mutated.Add(p.OriginalDefinition);}}}
 var types=new List<INamedTypeSymbol>();foreach(var t in trees.Take(files.Count)){var m=comp.GetSemanticModel(t);foreach(var d in t.GetRoot().DescendantNodes().OfType<TypeDeclarationSyntax>()){var s=(INamedTypeSymbol)m.GetDeclaredSymbol(d);if(!types.Contains(s,SymbolEqualityComparer.Default))types.Add(s);}}
 int Depth(INamedTypeSymbol t){int d=0;for(var b=t.BaseType;b!=null;b=b.BaseType)d++;return d;}var st=new Dictionary<string,StringBuilder>();var o=new StringBuilder("// Wygenerowano ze skryptów C# gry Krypta Popiołów. Zmiany wprowadza się w C#.\nexport function load(U,$b,$eq,$as,$throw){\n");
 foreach(var t in types.OrderBy(Depth)){var s=new StringBuilder();o.Append(Mod(t,s));st[t.Name]=s;}
 var first=new[]{"P","Balance","StatInfo","Boons","Weapons","Spells","MetaShop","Loot","Bestiary","Affixes"};foreach(var k in first.Concat(st.Keys.Except(first)))o.Append(st[k]);
 o.Append("return {"+string.Join(",",types.Select(t=>TN(t)))+"};}\n");File.WriteAllText(a[2],o.ToString());File.WriteAllLines("/tmp/api.txt",api.OrderBy(x=>x));Console.WriteLine($"typy {types.Count}, znaki {o.Length}, api {api.Count}");}
}
