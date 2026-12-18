import React from "react";
import { View, Text, StyleSheet, Image, ActivityIndicator, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Section,{common as s} from "./Section";
export default function Skills({skills=[],loading}){return <Section title="Kỹ năng chuyên môn" icon="construct-outline"><View style={s.card}>{loading?<ActivityIndicator size="small" color="#F97316"/>:skills.length===0?<Text style={s.empty}>Chưa có kỹ năng</Text>:<View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}>{skills.map((v,i)=><View key={i} style={{backgroundColor:"#FFF7ED",borderColor:"#FED7AA",borderWidth:1,borderRadius:10,padding:10,flexDirection:"row",alignItems:"center",gap:6}}><Ionicons name="construct-outline" size={14} color="#F97316"/><Text style={{color:"#C2410C",fontWeight:"600",fontSize:13}}>{v}</Text></View>)}</View>}</View></Section>}
