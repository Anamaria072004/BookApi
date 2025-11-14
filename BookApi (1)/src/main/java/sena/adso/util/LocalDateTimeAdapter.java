package sena.adso.util;

import com.google.gson.TypeAdapter;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonWriter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class LocalDateTimeAdapter extends TypeAdapter<LocalDateTime> {
    private static final DateTimeFormatter F = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    @Override
    public void write(JsonWriter out, LocalDateTime value) throws IOException {
        if (value == null) { out.nullValue(); return; }
        out.value(value.format(F));
    }

    @Override
    public LocalDateTime read(JsonReader in) throws IOException {
        String s = in.nextString();
        if (s == null || s.isEmpty()) return null;
        return LocalDateTime.parse(s, F);
    }
}
