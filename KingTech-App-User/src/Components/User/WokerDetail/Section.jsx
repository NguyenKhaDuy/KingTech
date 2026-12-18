import React from "react";
import { View, Text, StyleSheet, Image, ActivityIndicator, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
export default function Section({title,icon,children}) { return <View style={s.section}><View style={s.heading}><View style={s.icon}><Ionicons name={icon} size={21} color="#F97316"/></View><Text style={s.title}>{title}</Text></View>{children}</View> }
export const common=StyleSheet.create({card:{backgroundColor:"#fff",borderWidth:1,borderColor:"#E2E8F0",borderRadius:18,padding:14},empty:{color:"#64748B",fontSize:13,textAlign:"center",padding:12},row:{flexDirection:"row",alignItems:"center",gap:12},icon:{width:40,height:40,borderRadius:12,backgroundColor:"#FFF7ED",alignItems:"center",justifyContent:"center"},label:{color:"#64748B",fontSize:12},value:{color:"#334155",fontSize:14,fontWeight:"600",marginTop:4},line:{borderBottomWidth:1,borderBottomColor:"#F1F5F9",paddingVertical:12}});
const s=StyleSheet.create({section:{marginTop:22},heading:{flexDirection:"row",alignItems:"center",gap:10,marginBottom:12},icon:common.icon,title:{flex:1,fontSize:17,fontWeight:"800",color:"#0F172A"}});
